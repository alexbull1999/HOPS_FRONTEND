# Omnia Frontend

[![Azure Static Web Apps CI/CD](https://github.com/alexbull1999/HOPS_FRONTEND/actions/workflows/azure-static-web-apps-mango-bush-079525710.yml/badge.svg)](https://github.com/alexbull1999/HOPS_FRONTEND/actions)

Omnia - Healthcare Operations Management - Frontend Application

## 🚀 Live Site

**Development:** https://mango-bush-079525710.2.azurestaticapps.net/

## 🧪 Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Run tests once
npm run test:run

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix

# Build for production
npm run build
```

## ✅ CI/CD Pipeline

Every push to `main` triggers:
1. ✅ ESLint code quality checks
2. ✅ Vitest unit tests
3. ✅ Build verification
4. 🚀 Automatic deployment to Azure (only if all tests pass)

## 📁 Project Structure
```
hops-frontend/
├── src/
│   ├── components/      # React components
│   ├── pages/          # Page components
│   ├── services/       # API services
│   ├── hooks/          # Custom hooks
│   ├── context/        # React context
│   ├── utils/          # Utility functions
│   └── test/           # Test configuration
├── .github/
│   └── workflows/      # GitHub Actions
└── package.json
```

## 🧑‍💻 Tech Stack

- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS
- **Routing:** React Router
- **State:** React Query
- **Testing:** Vitest + React Testing Library
- **Linting:** ESLint
- **Deployment:** Azure Static Web Apps