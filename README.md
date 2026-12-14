# Portfolio Website

Personal portfolio showcasing my software engineering work and projects.

**Live:** [portfolio link](https://www.wasifsiddique.com/)

## Tech Stack

- React + TypeScript with Vite
- Framer Motion for animations
- Netlify for hosting
- Custom CSS (Grid, Flexbox)

## Local Development

```bash
# Use Node 24 and install the locked dependencies
npm ci

# Start dev server
npm start

# Run tests and audit dependencies
npm test
npm audit

# Build for production
npm run build
```

## Project Structure

```
portfolio/
├── public/
│   ├── resume/              # Resume PDF
│   ├── LinkedInHeadshot.jpg
│   └── logo.svg            # Custom WS logo
├── src/
│   ├── components/
│   │   ├── Hero.tsx
│   │   ├── About.tsx
│   │   ├── Projects.tsx
│   │   ├── Contact.tsx
│   │   └── Navigation.tsx
│   └── App.tsx
```

## Deployment

Netlify publishes the static site from the build directory.

Build command: `npm run build`  
Publish directory: `build`

## Contact

Wasif Sarwar Siddique

[<img src="./public/logo.svg" alt="Portfolio - wasifsiddique.com" height="28" />](https://wasifsiddique.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/wasifsiddique)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/wasifsarwar)
[![Email](https://img.shields.io/badge/Email-FFFFFF?style=for-the-badge&logo=gmail&logoColor=EA4335)](mailto:wasif.sarwar9@gmail.com)
