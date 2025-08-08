# URLPT Frontend

A modern React-based SaaS application for campaign management, user analytics, and marketing automation. Built with TypeScript, Vite, and Tailwind CSS.

![URLPT Banner](banner.png)

## 🚀 Features

### Core Functionality
- **Campaign Management** - Create, edit, and manage marketing campaigns with drag-and-drop builder
- **User Analytics** - Real-time dashboard with interactive charts and visitor tracking
- **Template System** - Email template management with preview and testing capabilities
- **User Segmentation** - Dynamic user grouping and behavioral targeting
- **Contact Management** - Complete CRM functionality with import/export
- **Payment Integration** - Razorpay integration for subscription management
- **Role-based Access** - Admin and user roles with protected routes

### Technical Features
- **Modern React 18** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **Tailwind CSS** for utility-first styling
- **Redux Toolkit** for state management
- **Material-UI** components for consistent UI
- **ApexCharts** for data visualization
- **Formik + Yup** for form handling and validation
- **JWT Authentication** with auto-logout security

## 🛠️ Tech Stack

- **Framework**: React 18.3.1 + TypeScript 5.7.2
- **Build Tool**: Vite 6.1.0
- **Styling**: Tailwind CSS 4.0.8
- **State Management**: Redux Toolkit 2.6.1
- **Routing**: React Router DOM 7.3.0
- **UI Library**: Material-UI 6.4.7
- **Charts**: ApexCharts 4.1.0
- **Forms**: Formik 2.4.6 + Yup 1.6.1
- **HTTP Client**: Axios 1.8.2
- **Icons**: React Icons 5.5.0 + Lucide React 0.488.0
- **Date Handling**: date-fns 4.1.0
- **Payment**: Razorpay 2.9.6

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   VITE_API_BASE_URL=your_backend_api_url
   VITE_RAZORPAY_KEY=your_razorpay_key
   ```

4. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Campaign/        # Campaign-related components
│   │   ├── Templates/       # Template management
│   │   ├── Users/          # User management
│   │   ├── ui/             # Base UI components
│   │   └── form/           # Form components
│   ├── pages/              # Page components
│   │   ├── AuthPages/      # Authentication pages
│   │   ├── Campaigns/      # Campaign pages
│   │   ├── Dashboard/      # Dashboard pages
│   │   └── Templates/      # Template pages
│   ├── layout/             # Layout components
│   ├── hooks/              # Custom React hooks
│   ├── services/           # API services
│   ├── store/              # Redux store
│   ├── slices/             # Redux slices
│   ├── utils/              # Utility functions
│   ├── context/            # React context
│   ├── Guards/             # Route guards
│   └── icons/              # SVG icons
├── public/                 # Static assets
├── dist/                   # Build output
└── package.json           # Dependencies and scripts
```

## 🚀 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:prod` - Build and deploy to production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run dev:prod` - Start production mode

## 🎯 Key Features

### Authentication System
- JWT-based authentication with localStorage
- Role-based access control (Admin/User)
- Protected routes with automatic redirection
- Auto-logout functionality for security
- Login history tracking

### Dashboard & Analytics
- Real-time dashboard with key metrics
- Interactive charts using ApexCharts
- User behavior analytics
- Campaign performance tracking
- Visitor data visualization

### Campaign Management
- Campaign creation and editing
- Template-based campaigns
- Drag-and-drop campaign builder
- Trigger-based automation
- Campaign analytics and statistics
- A/B testing capabilities

### Template System
- Email template management
- Drag-and-drop template builder
- Preview and testing capabilities
- Template categorization

## 🔧 Configuration

### Vite Configuration
The project uses Vite for fast development and optimized builds. Configuration is in `vite.config.ts`:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

export default defineConfig({
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        exportType: "named",
        namedExport: "ReactComponent",
      },
    }),
  ],
});
```

### Tailwind CSS
The project uses Tailwind CSS 4.0.8 for styling with PostCSS configuration.

### TypeScript
TypeScript configuration is set up with strict type checking and modern ES features.

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Vercel Deployment
The project includes `vercel.json` for easy deployment to Vercel:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

### Environment Variables
Make sure to set the following environment variables in production:
- `VITE_API_BASE_URL` - Backend API URL
- `VITE_RAZORPAY_KEY` - Razorpay public key

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Use TypeScript for all new components
- Follow ESLint configuration
- Use Tailwind CSS for styling
- Write meaningful commit messages

## 📝 License

This project is proprietary software owned by URLPT. Commercial use requires licensing and payment. See the [LICENSE](LICENSE) file for detailed terms and restrictions.

**For licensing inquiries:** licensing@urlpt.com

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for detailed documentation
- Review the component documentation in the codebase

## 🔗 Related Links

- [Backend Repository](../backend/README.md)
- [API Documentation](../backend/docs/)
- [Deployment Guide](./docs/deployment.md)

---

**Built with ❤️ using React, TypeScript, and Vite**
