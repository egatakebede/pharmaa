# Pharmacy Management System 
 
A comprehensive pharmacy management system built with React, Firebase, and modern web technologies. 
 
## Features 
 
- **Inventory Management** - Track and manage pharmacy stock 
- **Sales Processing** - Handle customer transactions and invoices 
- **Prescription Management** - Digital prescription records 
- **Customer Management** - Customer database and profiles 
- **Supplier Management** - Vendor and supplier information 
- **Reporting** - Sales, inventory, and financial reports 
- **Authentication** - Secure user login with email verification 
 
## Tech Stack 
 
- **Frontend**: React, Vite, Tailwind CSS 
- **Backend**: Firebase (Authentication, Firestore) 
- **State Management**: React Context API 
- **Deployment**: Vercel/Netlify (Ready) 
 
## Project Structure 
 
``` 
pharmaa/ 
ÃÄÄ src/ 
³   ÃÄÄ components/     # Reusable UI components 
³   ÃÄÄ pages/          # Main application pages 
³   ÃÄÄ authService.js  # Authentication logic 
³   ÀÄÄ firebase.js     # Firebase configuration 
ÃÄÄ public/             # Static assets 
ÀÄÄ package.json        # Dependencies and scripts 
``` 
 
## Installation 
 
1. Clone the repository 
\`\`\`bash 
git clone https://github.com/egatakebede/pharmaa.git 
\`\`\` 
2. Install dependencies 
\`\`\`bash 
cd pharmaa 
npm install 
\`\`\` 
3. Set up environment variables 
\`\`\`bash 
cp .env.example .env 
\`\`\` 
4. Start development server 
\`\`\`bash 
npm run dev 
\`\`\` 
 
## Environment Variables 
 
Create a \`.env\` file with: 
\`\`\` 
VITE_FIREBASE_API_KEY=your_api_key 
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com 
VITE_FIREBASE_PROJECT_ID=your_project_id 
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com 
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id 
VITE_FIREBASE_APP_ID=your_app_id 
\`\`\` 
 
## Available Scripts 
 
- \`npm run dev\` - Start development server 
- \`npm run build\` - Build for production 
- \`npm run preview\` - Preview production build 
- \`npm run lint\` - Run ESLint 
 
## Contributing 
 
1. Fork the repository 
2. Create a feature branch 
3. Commit your changes 
4. Push to the branch 
5. Open a Pull Request 
 
## License 
 
This project is licensed under the MIT License. 
