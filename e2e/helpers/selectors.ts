export const SEL = {
  // Marketing page
  GET_STARTED_BTN: 'text=Get Started — It\'s Free',
  HERO_HEADLINE: 'h1',
  
  // Login modal
  SKIP_LOGIN_BTN: 'text=Skip for now',
  GOOGLE_SIGNIN_BTN: 'button:has-text("Sign in with Google")',
  
  // Guest profile form
  GUEST_NAME_INPUT: 'input[placeholder="Your Name"]',
  GUEST_AGE_SELECT: 'select',
  GUEST_PROFESSION_INPUT: 'input[placeholder*="Profession"]',
  GUEST_CONTINUE_BTN: 'text=Continue',
  
  // Dashboard & Resume List
  DASHBOARD_TITLE: 'text=Your Resumes',
  CREATE_RESUME_BTN: 'text=Create New Resume',
  RESUME_CARD: 'div.group.relative',
  
  // Editor Side Nav (by title attribute on buttons in nav rail)
  NAV_PERSONAL: 'button[title="Personal Info"]',
  NAV_EXPERIENCE: 'button[title="Experience"]',
  NAV_EDUCATION: 'button[title="Education"]',
  NAV_SKILLS: 'button[title="Skills"]',
  NAV_PROJECTS: 'button[title="Projects"]',
  NAV_CERTIFICATIONS: 'button[title="Certifications"]',
  NAV_CUSTOM: 'button[title="Custom Sections"]',
  NAV_DESIGN: 'button[title="Design"]',
  
  // Personal Info Section
  PERSONAL_NAME_INPUT: 'input[name="name"]',
  PERSONAL_TITLE_INPUT: 'input[name="title"]',
  PERSONAL_EMAIL_INPUT: 'input[name="email"]',
  PERSONAL_PHONE_INPUT: 'input[name="phone"]',
  PERSONAL_LOCATION_INPUT: 'input[name="location"]',
  PERSONAL_WEBSITE_INPUT: 'input[name="website"]',
  PERSONAL_LINKEDIN_INPUT: 'input[name="linkedin"]',
  PERSONAL_GITHUB_INPUT: 'input[name="github"]',
  PERSONAL_SUMMARY_INPUT: 'textarea[name="summary"]',
  
  // Experience Section
  ADD_EXPERIENCE_BTN: 'button:has-text("Add Experience")',
  EXP_COMPANY_INPUT: 'input[aria-label="Company"], input[placeholder="Company Name"]',
  EXP_ROLE_INPUT: 'input[aria-label="Role / Title"], input[placeholder="Software Engineer"]',
  EXP_LOCATION_INPUT: 'input[aria-label="Location"], input[placeholder="San Francisco, CA"]',
  EXP_CURRENT_CHECKBOX: 'input[type="checkbox"]',
  EXP_DESC_TEXTAREA: 'textarea',
  
  // Education Section
  ADD_EDUCATION_BTN: 'button:has-text("Add Education")',
  EDU_INSTITUTION_INPUT: 'input[aria-label="Institution"], input[placeholder="MIT"], input[placeholder="University or Institution"]',
  EDU_DEGREE_INPUT: 'input[aria-label="Degree"], input[placeholder="Bachelor of Science"], input[placeholder*="Degree"]',
  EDU_FIELD_INPUT: 'input[aria-label="Field of Study"], input[placeholder="Computer Science"], input[placeholder*="Field of Study"]',
  EDU_GPA_INPUT: 'input[aria-label="GPA (optional)"], input[placeholder="3.8 / 4.0"]',
  
  // Skills Section
  ADD_SKILL_BTN: 'button:has-text("Add")',
  SKILL_NAME_INPUT: 'input[placeholder="Skill name"]',
  SKILL_CATEGORY_INPUT: 'select, input[placeholder="Custom category name..."]',
  SKILL_LEVEL_SLIDER: 'input[type="range"]',
  
  // Projects Section
  ADD_PROJECT_BTN: 'button:has-text("Add Project")',
  PROJ_NAME_INPUT: 'input[aria-label="Project Name"], input[placeholder="My Awesome Project"], input[placeholder="Project Name"]',
  PROJ_DESC_TEXTAREA: 'textarea',
  PROJ_LIVE_INPUT: 'input[aria-label="Live URL"], input[placeholder="https://project.com"]',
  PROJ_GITHUB_INPUT: 'input[aria-label="GitHub URL"], input[placeholder="https://github.com/..."]',
  PROJ_FEATURED_BTN: 'button:has-text("Featured")',
  
  // Certifications Section
  ADD_CERT_BTN: 'button:has-text("Add Certification")',
  CERT_NAME_INPUT: 'input[aria-label="Certification Name"], input[placeholder="Certification Name"]',
  CERT_ISSUER_INPUT: 'input[aria-label="Issuing Organization"], input[placeholder="Issuing Agency"]',
  CERT_URL_INPUT: 'input[aria-label="Credential URL"], input[placeholder="https://..."]',

  // Design Section
  DESIGN_THEME_COLOR_BTN: 'button.rounded-full[style*="background"]',
  DESIGN_FONT_BTN: 'button:has-text("Inter"), button:has-text("Roboto"), button:has-text("Outfit"), button:has-text("Merriweather"), button:has-text("Playfair Display"), button:has-text("JetBrains Mono")',

  // Toolbar Mode Tabs
  MODE_EDITOR: 'nav[data-tour-step="mode-tabs"] button:has-text("Editor"), button:has-text("Editor")',
  MODE_RESUME: 'nav[data-tour-step="mode-tabs"] button:has-text("Resume"), button:has-text("Resume")',
  MODE_PORTFOLIO: 'nav[data-tour-step="mode-tabs"] button:has-text("Portfolio"), button:has-text("Portfolio")',
  
  // Toolbar Actions
  AI_GENERATE_BTN: 'button[title="Generate Resume with AI"]',
  THEME_TOGGLE_BTN: 'button[title^="Theme:"]',
  SHARE_BTN: 'button[title="Share Resume"]',
  DOWNLOAD_PDF_BTN: 'button:has-text("Download PDF")',
  DOWNLOAD_DROPDOWN_BTN: 'button:has(svg.lucide-chevron-down)',
  PREVIEW_PDF_BTN: 'text=Preview PDF',
  SETTINGS_BTN: 'button[title="Settings"]',
  
  // User menu & Auth
  USER_MENU_BTN: 'button.group:has(svg.lucide-chevron-down)',
  CLEAR_DATA_BTN: 'text=Clear Data & Exit',
  SIGN_OUT_BTN: 'text=Sign out',
  
  // Modals
  SETTINGS_MODAL_ROOT: 'div[role="dialog"]',
  SHARE_MODAL_ROOT: 'div:has-text("Share Your Resume")',
  SHARE_SLUG_INPUT: 'input[placeholder*="my-custom-link"]',
  
  // Resume preview
  RESUME_PREVIEW: '#resume-preview',
};
