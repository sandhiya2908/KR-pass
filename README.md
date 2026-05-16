# HostelPass - Digital Hostel Outpass System

A complete React Native Expo application for managing hostel outpass requests with role-based access control for Students, Staff, and Wardens.

## Features

### 🔐 Authentication System
- Role-based login (Student, Staff, Warden)
- User verification without Supabase Auth
- Secure credential validation

### 👨‍🎓 Student Features
- Apply for outpass requests
- View request status and history
- QR code generation for approved passes
- Real-time status updates

### 👨‍🏫 Staff Features
- Review and approve student requests
- Filter requests by urgency and date
- Add remarks for rejections
- Department and year-based access

### 👮‍♂️ Warden Features
- Final approval for requests
- QR code scanner for entry/exit
- Live campus status monitoring
- Violation tracking

## Tech Stack

- **Frontend**: React Native (Expo)
- **Language**: JavaScript
- **Database**: Supabase (Database only)
- **Navigation**: React Navigation
- **UI Components**: Custom components with consistent design
- **QR Code**: react-native-qrcode-svg
- **Camera**: expo-barcode-scanner

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Avatar.js
│   ├── Button.js
│   ├── Card.js
│   ├── LoadingSpinner.js
│   └── StatusBadge.js
├── constants/           # App constants
│   └── colors.js
├── navigation/          # Navigation setup
│   ├── AppNavigator.js
│   ├── AuthStack.js
│   ├── StudentStack.js
│   ├── StaffStack.js
│   └── WardenStack.js
├── screens/            # Screen components
│   ├── auth/           # Authentication screens
│   │   ├── SplashScreen.js
│   │   ├── LoginScreen.js
│   │   └── SignupScreen.js
│   ├── student/        # Student screens
│   │   ├── StudentDashboard.js
│   │   ├── ApplyOutpass.js
│   │   ├── OutpassStatus.js
│   │   └── OutpassHistory.js
│   ├── staff/          # Staff screens
│   │   ├── StaffDashboard.js
│   │   └── RequestDetail.js
│   └── warden/         # Warden screens
│       ├── WardenDashboard.js
│       ├── ApprovalScreen.js
│       └── QRScanner.js
├── services/           # API services
│   └── supabase.js
└── utils/              # Utility functions
```

## Database Schema

### Tables

1. **students**
   - id (uuid)
   - name
   - reg_no (unique)
   - department
   - dept_code
   - year
   - password

2. **staff**
   - id (uuid)
   - name
   - staff_id (unique)
   - department
   - year
   - password

3. **wardens**
   - id (uuid)
   - name
   - warden_id (unique)
   - hostel_block
   - password

4. **outpass_requests**
   - id (uuid)
   - student_id
   - student_name
   - roll_number
   - department
   - year
   - reason
   - type (general, medical, event)
   - destination
   - departure_date (timestamp)
   - return_date (timestamp)
   - status (pending, staffApproved, wardenApproved, rejected)
   - staff_remark
   - warden_remark
   - created_at

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a new Supabase project
2. Run the SQL schema provided above
3. Update `src/services/supabase.js` with your Supabase URL and anon key:

```javascript
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
```

### 3. Add Assets

Create an `assets` folder in the root directory and add:
- `logo.png` - App logo
- `splash.png` - Splash screen image
- `icon.png` - App icon
- `adaptive-icon.png` - Adaptive icon

### 4. Run the App

```bash
# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on Web
npm run web
```

## Usage

### Student Login
1. Select "Student" role
2. Enter registration number and password
3. Access dashboard and apply for outpasses

### Staff Login
1. Select "Staff" role
2. Enter staff ID and password
3. Review and approve requests from your department

### Warden Login
1. Select "Warden" role
2. Enter warden ID and password
3. Final approval and QR scanning

## Status Flow

1. **Pending** → Student submits request
2. **Staff Approved** → Staff reviews and approves
3. **Warden Approved** → Warden gives final approval
4. **Rejected** → Request rejected at any stage

## QR Code System

- QR codes are generated for approved passes
- Contains request ID, student ID, and validity period
- Wardens can scan QR codes to validate passes
- Real-time validation checks status and time validity

## Design Principles

- Clean, modern UI with consistent design language
- Role-based color coding (Yellow: Pending, Green: Approved, Red: Rejected)
- Responsive layouts for different screen sizes
- Accessibility considerations
- Error handling and loading states

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For any issues or questions, please create an issue in the repository.
