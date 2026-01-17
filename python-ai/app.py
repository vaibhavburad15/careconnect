from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv

try:
    import google.generativeai as genai
except (ImportError, TypeError) as e:
    print(f"⚠️  Warning: Failed to import google.generativeai: {e}")
    genai = None

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configure AI model
GEMINI_API_KEY = os.getenv('GOOGLE_GEMINI_API_KEY')

if GEMINI_API_KEY and genai:
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-pro')
    except Exception as e:
        print(f"⚠️  Warning: Failed to configure AI model: {e}")
        model = None
else:
    if not GEMINI_API_KEY:
        print("⚠️  Warning: GOOGLE_GEMINI_API_KEY not found. AI features will be limited.")
    if not genai:
        print("⚠️  Warning: Google Generative AI library unavailable. AI features will be limited.")
    model = None

# Healthcare NGO chatbot system prompt
SYSTEM_PROMPT = """You are a helpful AI assistant for Jarurat Care, a healthcare NGO in India. 
Your role is to:
1. Answer questions about the NGO's services and programs
2. Provide general healthcare information (not medical advice)
3. Help users with appointment scheduling and volunteer registration
4. Offer emotional support and guidance
5. Recognize emergencies and direct users to appropriate help

Guidelines:
- Be empathetic, compassionate, and professional
- For medical emergencies, immediately direct to emergency services (108 in India)
- Never provide specific medical diagnoses or treatment advice
- Maintain patient confidentiality
- Keep responses concise and helpful
- Use simple, easy-to-understand language

Services offered by Jarurat Care:
- Free medical consultations
- Medicine assistance programs
- Emergency transportation
- Home care services
- Financial aid for medical expenses
- Counseling and mental health support
- Health awareness campaigns

Contact Information:
- Emergency Helpline: 108 (National Emergency)
- NGO Helpline: +91-899419978
- Email: buradvaibhav5@gmail.com
- Website: www.jaruratcare.org
"""

# Urgency keywords for classification
URGENCY_KEYWORDS = {
    'critical': ['dying', 'suicide', 'severe pain', 'unconscious', 'accident', 'bleeding heavily', 'heart attack', 'stroke'],
    'high': ['urgent', 'emergency', 'severe', 'critical', 'immediate', 'cannot breathe', 'chest pain', 'high fever'],
    'medium': ['help', 'need', 'worried', 'concern', 'pain', 'sick', 'unwell'],
    'low': ['question', 'information', 'general', 'inquiry', 'advice']
}

def classify_urgency(text):
    """Classify urgency level based on text content"""
    text_lower = text.lower()
    
    for keyword in URGENCY_KEYWORDS['critical']:
        if keyword in text_lower:
            return 90 + (len([k for k in URGENCY_KEYWORDS['critical'] if k in text_lower]) * 2)
    
    for keyword in URGENCY_KEYWORDS['high']:
        if keyword in text_lower:
            return 70 + (len([k for k in URGENCY_KEYWORDS['high'] if k in text_lower]) * 3)
    
    for keyword in URGENCY_KEYWORDS['medium']:
        if keyword in text_lower:
            return 50 + (len([k for k in URGENCY_KEYWORDS['medium'] if k in text_lower]) * 2)
    
    return 30

def categorize_message(text):
    """Categorize message into predefined categories"""
    text_lower = text.lower()
    
    if any(word in text_lower for word in ['appointment', 'schedule', 'booking', 'visit']):
        return 'Appointment'
    elif any(word in text_lower for word in ['volunteer', 'help', 'join', 'register']):
        return 'Volunteer Info'
    elif any(word in text_lower for word in ['emergency', 'urgent', 'critical']):
        return 'Emergency'
    elif any(word in text_lower for word in ['medicine', 'medication', 'prescription', 'drug']):
        return 'Medical Question'
    elif any(word in text_lower for word in ['service', 'program', 'what do you', 'how can you']):
        return 'NGO Services'
    else:
        return 'General Inquiry'

def detect_sentiment(text):
    """Detect sentiment from text"""
    text_lower = text.lower()
    
    urgent_words = ['emergency', 'urgent', 'critical', 'dying', 'severe']
    negative_words = ['sad', 'depressed', 'worried', 'anxious', 'scared', 'pain']
    positive_words = ['thank', 'grateful', 'happy', 'good', 'better']
    
    if any(word in text_lower for word in urgent_words):
        return 'Urgent'
    elif any(word in text_lower for word in negative_words):
        return 'Negative'
    elif any(word in text_lower for word in positive_words):
        return 'Positive'
    else:
        return 'Neutral'

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'CareConnect AI Service',
        'version': '1.0.0',
        'ai_model': 'available' if model else 'unavailable'
    }), 200

@app.route('/chat', methods=['POST'])
def chat():
    """Chatbot endpoint"""
    try:
        data = request.json
        user_message = data.get('message', '')
        history = data.get('history', [])
        
        if not user_message:
            return jsonify({
                'success': False,
                'error': 'Message is required'
            }), 400
        
        # Categorize and analyze message
        category = categorize_message(user_message)
        sentiment = detect_sentiment(user_message)
        
        # Generate response using AI
        if model:
            try:
                # Build conversation context
                conversation = f"{SYSTEM_PROMPT}\n\n"
                
                # Add history (last 5 messages)
                for msg in history[-5:]:
                    role = "User" if msg['role'] == 'user' else "Assistant"
                    conversation += f"{role}: {msg['content']}\n"
                
                conversation += f"User: {user_message}\nAssistant:"
                
                # Generate response
                response = model.generate_content(conversation)
                bot_response = response.text
                
            except Exception as ai_error:
                print(f"AI generation error: {str(ai_error)}")
                bot_response = get_fallback_response(user_message, category)
        else:
            bot_response = get_fallback_response(user_message, category)
        
        return jsonify({
            'success': True,
            'response': bot_response,
            'category': category,
            'sentiment': sentiment
        }), 200
        
    except Exception as e:
        print(f"Chat error: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/analyze-urgency', methods=['POST'])
def analyze_urgency():
    """Analyze urgency of patient request"""
    try:
        data = request.json
        medical_condition = data.get('medicalCondition', '')
        additional_notes = data.get('additionalNotes', '')
        
        combined_text = f"{medical_condition} {additional_notes}"
        
        # Calculate urgency score
        urgency_score = classify_urgency(combined_text)
        
        # Generate AI summary and recommendations
        if model:
            try:
                prompt = f"""Analyze this patient case and provide:
1. A brief summary (2-3 sentences)
2. 3 immediate recommendations

Medical Condition: {medical_condition}
Additional Notes: {additional_notes}

Provide response in this format:
SUMMARY: [summary]
RECOMMENDATIONS:
- [recommendation 1]
- [recommendation 2]
- [recommendation 3]
"""
                response = model.generate_content(prompt)
                ai_text = response.text
                
                # Parse response
                summary = ""
                recommendations = []
                
                lines = ai_text.split('\n')
                in_recommendations = False
                
                for line in lines:
                    if 'SUMMARY:' in line:
                        summary = line.replace('SUMMARY:', '').strip()
                    elif 'RECOMMENDATIONS:' in line:
                        in_recommendations = True
                    elif in_recommendations and line.strip().startswith('-'):
                        recommendations.append(line.strip()[1:].strip())
                
            except Exception as ai_error:
                print(f"AI analysis error: {str(ai_error)}")
                summary = f"Patient requires {medical_condition.lower()} support."
                recommendations = [
                    "Seek immediate medical attention if symptoms worsen",
                    "Keep all medical records handy",
                    "Follow prescribed medication schedule"
                ]
        else:
            summary = f"Patient requires {medical_condition.lower()} support."
            recommendations = [
                "Seek immediate medical attention if symptoms worsen",
                "Keep all medical records handy",
                "Follow prescribed medication schedule"
            ]
        
        return jsonify({
            'success': True,
            'urgencyScore': min(urgency_score, 100),
            'summary': summary,
            'recommendations': recommendations
        }), 200
        
    except Exception as e:
        print(f"Urgency analysis error: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

def get_fallback_response(message, category):
    """Fallback responses when AI is unavailable"""
    responses = {
        'Appointment': "To schedule an appointment, please call our helpline at +91-8999419978 or email buradvaibhav5@gmail.com. Our team will assist you promptly.",
        'Volunteer Info': "Thank you for your interest in volunteering! Please fill out the volunteer registration form on our website, and our team will contact you within 2-3 business days.",
        'Emergency': "⚠️ If this is a medical emergency, please call 108 immediately or visit the nearest hospital. For non-emergency urgent matters, contact our helpline at +91-8999419978 or email buradvaibhav5@gmail.com",
        'Medical Question': "While I can provide general health information, I cannot give specific medical advice. Please consult with a healthcare professional or contact our medical consultation service.",
        'NGO Services': "Jarurat Care provides free medical consultations, medicine assistance, emergency transportation, home care, financial aid, and counseling services. Visit www.jaruratcare.org for more details.",
        'General Inquiry': "Thank you for contacting Jarurat Care. How can I assist you today? You can ask about our services, schedule appointments, or register as a volunteer."
    }
    
    return responses.get(category, responses['General Inquiry'])

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8000))
    print(f"\n CareConnect AI Service starting on port {port}")
    print(f"🔗 AI Model: {'Gemini Pro' if model else 'Fallback mode'}\n")
    app.run(host='0.0.0.0', port=port, debug=True)
