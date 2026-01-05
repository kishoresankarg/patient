# Digital Platform for Speech-Language Therapy Services

A comprehensive digital platform that connects supervisors, therapists, and patients for effective speech-language therapy management.

## 🚀 Features

### Authentication & Roles
- **JWT-based authentication** with role-based access control
- **Three user roles**: Supervisor, Therapist, Patient

### Supervisor Dashboard
- Add and manage patients
- Assign patients to therapists
- Approve/reject therapy plans
- Monitor overall platform activity

### Therapist Dashboard
- View assigned patients
- Create comprehensive therapy plans (goals, activities, duration)
- Log therapy sessions with progress tracking
- Upload progress reports

### Patient/Parent Dashboard
- View assigned therapy plans
- Track progress through interactive charts
- Submit feedback and ratings
- Access session history

## 🛠️ Tech Stack

- **Frontend**: React.js with Vite
- **Backend**: Node.js + Express
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT
- **UI**: TailwindCSS + Material-UI components
- **Charts**: Recharts for progress visualization
- **Styling**: TailwindCSS for rapid UI development

## 📁 Project Structure

```
speech-therapy-platform/
├── client/                 # React frontend
├── server/                 # Node.js backend
├── package.json            # Root package.json
└── README.md              # This file
```

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**:
   - Copy `.env.example` to `.env` in the server directory
   - Update MongoDB connection string and JWT secret

3. **Start development servers**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000

## 🔧 Environment Variables

Create a `.env` file in the server directory:

```env
MONGODB_URI=mongodb://localhost:27017/speech-therapy
JWT_SECRET=your-super-secret-jwt-key
PORT=5000
NODE_ENV=development
```

## 📊 Database Models

- **User**: Authentication and role management
- **Patient**: Patient information and therapy history
- **Therapist**: Therapist profiles and specializations
- **TherapyPlan**: Treatment plans with goals and activities
- **Session**: Therapy session logs and progress
- **ProgressReport**: Detailed progress tracking
- **Feedback**: Patient feedback and ratings

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Patients
- `GET /api/patients` - Get all patients (Supervisor/Therapist)
- `POST /api/patients` - Add new patient (Supervisor)
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient information

### Therapy Plans
- `POST /api/therapy-plans` - Create therapy plan (Therapist)
- `GET /api/therapy-plans` - Get therapy plans
- `PUT /api/therapy-plans/:id/approve` - Approve plan (Supervisor)
- `PUT /api/therapy-plans/:id/reject` - Reject plan (Supervisor)

### Sessions
- `POST /api/sessions` - Log therapy session (Therapist)
- `GET /api/sessions` - Get session history
- `PUT /api/sessions/:id` - Update session

### Progress Reports
- `POST /api/progress-reports` - Upload progress report (Therapist)
- `GET /api/progress-reports` - Get progress reports
- `GET /api/progress-reports/charts` - Get chart data

### Feedback
- `POST /api/feedback` - Submit feedback (Patient)
- `GET /api/feedback` - Get feedback (Therapist/Supervisor)

## 🎨 UI Components

Built with TailwindCSS and Material-UI for:
- Responsive design
- Modern, accessible interface
- Consistent component library
- Interactive charts and visualizations

## 🔒 Security Features

- JWT token authentication
- Role-based access control
- Input validation and sanitization
- Secure password hashing
- Protected API endpoints

## 📱 Responsive Design

- Mobile-first approach
- Cross-browser compatibility
- Accessible design patterns
- Touch-friendly interface

## 🚀 Deployment

### Frontend
```bash
cd clientlike that craete for patient dashboard
npm run build
```

### Backend
```bash
cd server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.
