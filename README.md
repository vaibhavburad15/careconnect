# CareConnect - AI-Powered Healthcare Support Platform

## 🎯 Project Overview

**CareConnect** is an intelligent healthcare support web application designed for **Jarurat Care NGO**. It streamlines patient support requests, volunteer management, and healthcare operations using AI-powered automation and chatbot capabilities.

### Developed for Jarurat Care NGO Full Stack Developer Internship Application

---

##  Key Features

### 1. **Multi-Purpose Forms**
- Patient Support Request Form with urgency classification
- Volunteer Registration with skill matching
- Healthcare Partner Contact Form
- Real-time form validation and feedback

### 2. **AI-Powered Chatbot** 
- **Generative AI Integration** using Gemini API
- Context-aware healthcare FAQ responses
- Appointment scheduling assistance
- Medication reminders and health tips
- Multilingual support capability
- Conversation memory and context retention

### 3. **Automated Features**
- **Auto-response System**: Instant email notifications
- **Smart Data Summaries**: AI-generated daily reports
- **Patient-Volunteer Matching**: Algorithm-based assignment
- **Urgency Detection**: NLP-powered case prioritization
- **Automated Analytics**: Real-time dashboard updates

### 4. **Admin Dashboard**
- Real-time statistics and metrics
- Request management interface
- Volunteer analytics and tracking
- AI insights and recommendations
- Export reports functionality

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern responsive design with Flexbox/Grid
- **JavaScript (ES6+)** - Async/await, modules
- **React.js** - Component-based UI architecture
- **Axios** - HTTP client for API calls

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **REST API** - RESTful architecture
- **JWT** - Authentication and authorization
- **Bcrypt** - Password hashing

### Database
- **MongoDB** - NoSQL database for flexible schema
- **Mongoose** - ODM for MongoDB

### AI & Automation
- **Python** - AI/ML scripts
- **OpenAI API / Google Gemini** - Generative AI chatbot
- **Natural Language Processing** - Text analysis
- **Automated Email** - Nodemailer integration

### DevOps & Tools
- **Git** - Version control
- **GitHub** - Repository hosting
- **dotenv** - Environment configuration
- **npm** - Package management

---

## 📁 Project Structure

```
careconnect/
├── frontend/                      # React frontend
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   ├── PatientForm.js
│   │   │   ├── VolunteerForm.js
│   │   │   ├── Chatbot.js
│   │   │   └── Dashboard.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── About.js
│   │   │   └── Contact.js
│   │   ├── styles/
│   │   │   ├── App.css
│   │   │   └── Chatbot.css
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── backend/                       # Node.js backend
│   ├── routes/
│   │   ├── patients.js
│   │   ├── volunteers.js
│   │   ├── chatbot.js
│   │   └── analytics.js
│   ├── models/
│   │   ├── Patient.js
│   │   ├── Volunteer.js
│   │   └── ChatHistory.js
│   ├── controllers/
│   │   ├── patientController.js
│   │   ├── volunteerController.js
│   │   └── chatbotController.js
│   ├── middleware/
│   │   ├── validation.js
│   │   └── errorHandler.js
│   ├── config/
│   │   └── database.js
│   ├── utils/
│   │   ├── emailService.js
│   │   └── matchingAlgorithm.js
│   └── server.js
│
├── python-ai/                     # Python AI services
│   ├── chatbot_service.py
│   ├── data_analysis.py
│   ├── requirements.txt
│   └── app.py
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Python 3.8+
- Git

### Step 1: Clone Repository
```bash
git clone https://github.com/yourusername/careconnect.git
cd careconnect
```

### Step 2: Backend Setup
```bash
# Install backend dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials
```

### Step 3: Frontend Setup
```bash
cd frontend
npm install
cd ..
```

### Step 4: Python AI Setup
```bash
cd python-ai
pip install -r requirements.txt
cd ..
```

### Step 5: Database Setup
```bash
# Start MongoDB locally or use MongoDB Atlas
# Update MONGODB_URI in .env file
```

---

## 🚀 Running the Application

### Start Backend Server
```bash
npm run dev
# Server runs on http://localhost:5000
```

### Start Frontend
```bash
cd frontend
npm start
# Frontend runs on http://localhost:3000
```

### Start Python AI Service
```bash
cd python-ai
python app.py
# AI service runs on http://localhost:8000
```

---

## 🔑 Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/careconnect

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here

# AI Configuration
GOOGLE_GEMINI_API_KEY=your_gemini_api_key

# Email Configuration (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# Python AI Service
PYTHON_AI_URL=http://localhost:8000

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

---

## 🤖 AI Features Explained

### 1. **Intelligent Chatbot**
- **Technology**:- Google Gemini
- **Capabilities**:
  - Healthcare FAQ responses
  - Appointment scheduling
  - Symptom checking (informational only)
  - Medicine information
  - NGO services explanation
- **Implementation**: REST API integration with conversation context

### 2. **Automated Data Summaries**
- Daily patient request summaries
- Volunteer activity reports
- Urgency-based case prioritization
- Trend analysis and insights

### 3. **Smart Matching Algorithm**
- Matches patients with suitable volunteers
- Based on location, skills, and availability
- ML-enhanced for better accuracy over time

### 4. **NLP-Powered Processing**
- Automatic urgency classification
- Sentiment analysis for critical cases
- Entity extraction (diseases, medications)
- Text summarization

---

## 📊 API Endpoints

### Patient Routes
```
POST   /api/patients              - Create patient request
GET    /api/patients              - Get all patients
GET    /api/patients/:id          - Get patient by ID
PUT    /api/patients/:id          - Update patient
DELETE /api/patients/:id          - Delete patient
```

### Volunteer Routes
```
POST   /api/volunteers            - Register volunteer
GET    /api/volunteers            - Get all volunteers
GET    /api/volunteers/:id        - Get volunteer by ID
PUT    /api/volunteers/:id        - Update volunteer
```

### Chatbot Routes
```
POST   /api/chatbot/message       - Send message to chatbot
GET    /api/chatbot/history/:id   - Get chat history
```

### Analytics Routes
```
GET    /api/analytics/summary     - Get dashboard summary
GET    /api/analytics/reports     - Generate reports
```

---

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern Interface**: Clean and intuitive
- **Accessibility**: WCAG 2.1 compliant
- **Loading States**: Smooth user feedback
- **Error Handling**: User-friendly error messages
- **Dark Mode Ready**: CSS variables for theming

---

## 🧪 Testing

```bash
# Run backend tests
npm test

# Run frontend tests
cd frontend
npm test
```

---

## 📦 Deployment

### Backend (Heroku/Railway/Render)
```bash
# Build and deploy
git push heroku main
```

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy build folder
```

### Database (MongoDB Atlas)
- Cloud-hosted MongoDB
- Update MONGODB_URI in environment variables

---

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: Bcrypt encryption
- **Input Validation**: Sanitization and validation
- **Rate Limiting**: API request throttling
- **CORS Configuration**: Cross-origin security
- **Environment Variables**: Sensitive data protection

---

## 🌟 Why This Project Stands Out

1. **Complete Full Stack**: Frontend (React) + Backend (Node.js) + Database (MongoDB)
2. **AI Integration**: Real working chatbot with Generative AI
3. **Real-world Use Case**: Directly applicable to NGO operations
4. **Clean Code**: Well-structured, documented, and maintainable
5. **Modern Practices**: REST API, async/await, modular design
6. **Scalability**: Architecture supports growth
7. **Innovation**: Smart matching algorithm and automation
8. **Skills Coverage**: All required technologies demonstrated

### Technical Highlights

- **Microservices Architecture**: Separate AI service
- **Error Handling**: Comprehensive error management
- **Database Design**: Efficient schema and indexing
- **API Design**: RESTful best practices
- **Code Quality**: ESLint, Prettier configured
- **Documentation**: Clear README and code comments

---

## 🤝 NGO Use Case Alignment

### For Jarurat Care NGO

1. **Patient Management**: Streamlines support request handling
2. **Volunteer Coordination**: Efficient matching and tracking
3. **24/7 Support**: AI chatbot for instant responses
4. **Data Insights**: Analytics for better decision-making
5. **Automation**: Reduces manual workload
6. **Scalability**: Supports growing operations
7. **Cost-Effective**: Open-source technologies

---

## 📧 Contact & Support

**Developer**: vaibhav burad
**Email**: buradvaibhav5@gmail.com 
**LinkedIn**: www.linkedin.com/in/vaibhav-burad-278414243
**GitHub**: https://github.com/vaibhavburad15

--- 

**Project Repository**: https://github.com/vaibhavburad15/careconnect

---

## 📄 License

This project is created for internship application purposes and educational use.

---

---

## 📝 Future Enhancements

- Voice-enabled chatbot
- Mobile app (React Native)
- Multi-language support
- Video consultation feature
- Advanced analytics dashboard
- Machine learning predictive models
- Blockchain for medical records
- IoT device integration

---
