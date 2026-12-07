[README.md](https://github.com/user-attachments/files/36006792/README.md)
# MediReach

**Give unused medicines a purpose.**

MediReach is a medicine donation and redistribution platform designed to connect people with safe, unused medicines to NGOs and clinics that can help distribute them to communities in need.

The platform provides separate workspaces for donors, NGOs/clinics, medicine verifiers, and administrators so that medicine donations can be submitted, reviewed, accepted, collected, and tracked through a structured workflow.

<p align="center">
  <img src="docs/screenshots/landing-page.jpg" alt="MediReach landing page" width="100%" />
</p>

## Table of Contents

- [Overview](#overview)
- [Platform Roles](#platform-roles)
- [Key Features](#key-features)
- [Screenshots](#screenshots)
- [Donation Workflow](#donation-workflow)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Contributing](#contributing)

## Overview

MediReach aims to reduce medicine waste while making unused medicines more accessible to organizations supporting people in need.

The application brings the donation process into one place:

- Donors can submit medicine donations and follow their status.
- NGOs and clinics can view available donations and manage collection requirements.
- Verifiers can review submitted medicine donations before they become available.
- Administrators can oversee users, organizations, approvals, and platform activity.

**Live application:** [https://medireach-frontend.vercel.app](https://medireach-frontend.vercel.app)

## Platform Roles

### 1. Donor

Donors can access a personal dashboard to monitor their contributions.

- View donation statistics and recent donations.
- Submit medicine donations.
- Track donation status, including pending, collected, accepted, or distributed states where applicable.
- View donation-related notifications.
- Review donation history.

### 2. NGO / Clinic

NGOs and clinics can manage medicine requirements and coordinate donations.

- View the organization dashboard.
- Browse matched and available donations.
- Track donations by workflow status.
- Manage medicine requirements.
- Search for donations relevant to the organization.

### 3. Verifier

The verifier workspace supports medicine donation review.

- View the verification dashboard and pending review queue.
- Review submitted donation details.
- Approve or reject donations.
- View previously reviewed donations and their outcomes.

### 4. Administrator

The administrator workspace provides platform-level oversight.

- View platform activity and summary metrics.
- Review NGO registration approvals.
- Manage user accounts across platform roles.
- Access platform reports.
- Monitor donation and distribution activity.

## Key Features

- **Role-based workspaces:** Separate dashboards and navigation for donors, NGOs/clinics, verifiers, and administrators.
- **Medicine donation management:** Donors can submit and track medicine donations.
- **Verification workflow:** Submitted donations can be reviewed before being made available to organizations.
- **Donation matching:** NGOs and clinics can browse matched donations and follow collection and distribution progress.
- **Requirements management:** Organizations can manage the medicines they currently require.
- **Notifications:** Users can receive updates related to donation activity.
- **Administration:** Admin users can manage accounts and review organization approvals.
- **Impact visibility:** Dashboard summaries highlight donation and distribution activity.

## Screenshots

### Landing Page and Authentication

| Landing Page | Login |
|---|---|
| ![MediReach landing page](docs/screenshots/landing-page.jpg) | ![MediReach login page](docs/screenshots/login-page.jpg) |

### Donor Portal

| Donor Dashboard | My Donations |
|---|---|
| ![Donor dashboard](docs/screenshots/donor-dashboard.jpg) | ![My donations](docs/screenshots/my-donations.jpg) |

### NGO / Clinic Portal

| NGO / Clinic Dashboard | Matched Donations |
|---|---|
| ![NGO and clinic dashboard](docs/screenshots/ngo-clinic-dashboard.jpg) | ![Matched donations](docs/screenshots/matched-donations.jpg) |

### Verifier Portal

| Verifier Dashboard | Reviewed History |
|---|---|
| ![Verifier dashboard](docs/screenshots/verifier-dashboard.jpg) | ![Reviewed history](docs/screenshots/reviewed-history.jpg) |

### Admin Portal

| Admin Dashboard | User Management |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![User management](docs/screenshots/user-management.jpg) |

## Donation Workflow

The screenshots show the following high-level workflow:

1. A donor submits a medicine donation.
2. The donation is reviewed by a verifier.
3. Once verified, it can be made available to NGOs and clinics.
4. An NGO or clinic can respond to a matched donation and coordinate collection.
5. Donation progress can be tracked through collection and distribution statuses.

> Medicine acceptance and redistribution should follow the applicable medicine-safety, storage, expiry, and local regulatory requirements.

## Getting Started

The repository-specific setup commands and environment variables depend on the source code configuration. Use the following general steps after cloning the project:

```bash
# Clone the repository
git clone <repository-url>

# Open the project directory
cd <project-directory>

# Install dependencies
npm install

# Start the development server
npm run dev
```

If the repository contains separate frontend and backend applications, install dependencies and follow the setup instructions in each application directory.

### Environment Variables

If the project uses environment variables, create the required `.env` file using the variable names documented by the project maintainer. **Do not commit API keys, database credentials, tokens, or other secrets to Git.**

## Deployment

The frontend is deployed on Vercel:

[Open MediReach](https://medireach-frontend.vercel.app)

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the changes locally.
5. Open a pull request with a clear description of the update.

## Note

This README documents the visible application workflows and screens shown in the supplied screenshots. Add the exact technology stack, repository-specific installation steps, backend/API details, and environment variable names after confirming them against the project source code.
