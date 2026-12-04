# ReBear – Interactive DIY App

## 1. Project Introduction

**Project name:** ReBear – Interactive DIY App

**Introduction:** ReBear is an interactive DIY app that helps users transform their old clothes into fabric toys through step-by-step sewing guidance.

**Target audience:** DIY enthusiasts, environmentalists interested in upcycling, and beginners in handmade crafts.

### Project Cover Image

<img width="1920" height="1080" alt="ReBear project cover image" src="https://github.com/user-attachments/assets/1d68476a-1bef-4fb4-9cf6-230ad2a1cf7d" />

### Project Goals

- Help users reuse existing fabric and turn old clothes into handmade toys.
- Provide a guided workflow from fabric upload and measurement through model selection, pattern assignment, preview and sewing.
- Make the creative process accessible to beginners through visual, step-by-step guidance.
- Support saved designs and review of the selected fabrics and pattern pieces.

### Key Features

The current WeChat Mini Program includes:

- A fabric library with photo upload, sample selection, editing, measurements and saved fabrics.
- Selection between the available fabric toy models.
- A design and preview interface for assigning fabrics to model parts.
- Saved design records with design details and used-fabric summaries.
- A step-by-step sewing guide with model-specific visuals and a five-step process.
- English and Chinese interface copy.

### User Journey Map

<img width="1163" height="214" alt="ReBear User Journey Map" src="https://github.com/user-attachments/assets/1ec2ef60-1164-47ac-80d0-16af8b576b66" />

## 2. Demo & Trial Access

### Release Status

The official production version is currently under WeChat Mini Program review. The review process is expected to take approximately 5–10 days.

### Option 1 – Run Locally

1. Clone or pull this repository.
2. Open WeChat Developer Tools.
3. Import the `wechat-app` folder from this repository.
4. Run the Mini Program and use the Preview function to test it on a real mobile device.

> **Repository note:** The Mini Program source folder is named `wechat-app`. There is no folder named `wechat` in the current repository. The root `project.config.json` also defines `wechat-app/` as `miniprogramRoot`.

### Option 2 – Trial Version

Users can scan the QR code below to access the ReBear WeChat Mini Program trial version.

**Access Requirements**
- Permission is required to access the trial version.
- Users may need to request authorization before entering the Mini Program.
- The access review process is expected to take **within 12 hours**.

**Trial QR Code**

![ReBear WeChat Mini Program Trial QR Code](docs/images/rebear-trial-qr.webp)

<sub>Mini Program Path: `pages/index/index`</sub>

**QR Code Expiry Date: December 11, 2026**

Please scan the QR code before its expiry date. Access is subject to authorization.

## 3. Environment & Configuration

This project is a **WeChat Mini Program**.

### Requirements

- WeChat Developer Tools.
- A WeChat account with permission to open or test the relevant Mini Program.
- A local copy of this repository.

### Local Setup

1. Download or clone the repository.
2. Open WeChat Developer Tools.
3. Select **Import Project** and import the `wechat-app` folder.
4. Confirm the selected Mini Program project directory and AppID.
5. Sign in with the approved WeChat account and use the Preview function for real-device testing.

### AppID and Configuration

The repository contains AppID values in Mini Program configuration files:

- `project.config.json` has `appid`: `wxcf62d5d9b23a93e3` and sets `wechat-app/` as `miniprogramRoot`.
- `wechat-app/project.config.json` has `appid`: `wx6c9981a5308e5cda` and project name `ReBear 新版 UI`.
- `wechat-app/project.private.config.json` contains local developer settings but no AppID in the inspected file.

AppID selection may differ between a developer's local project, the repository's root project, and the production account. Before running or uploading a build, confirm with the project owner which AppID belongs to the intended WeChat account and update the relevant configuration only when authorized. Do not commit private or production-only credentials.

Key settings are documented in `wechat-app/project.config.json`, including the Mini Program library version (`3.18.0`) and package ignore rules.

## 4. Repository Structure

| Path | Purpose |
| --- | --- |
| `wechat-app/` | Main WeChat Mini Program source. |
| `wechat-app/pages/` | Main Mini Program pages, including home, fabric library, model selection, measurement, saved designs and design details. |
| `wechat-app/package-design/` | Design subpackage containing the fabric assignment and pattern-design page. |
| `wechat-app/package-sewing/` | Sewing subpackage containing the step-by-step sewing guide. |
| `wechat-app/components/` | Reusable Mini Program components, including bottom navigation, preview, upload guidance and bear UI components. |
| `wechat-app/utils/` | Project utilities for models, fabrics, pattern masks, placement, seam allowance, design records, translation and visual assets. |
| `wechat-app/assets/` | Images, model assets, UV references, pattern materials and other packaged media. |
| `wechat-app/styles/` | Shared Mini Program style resources. |
| `wechat-app/templates/` | Shared WXML templates. |
| `tests/` | Node-based tests for fabric assets, pattern placement, preview behavior, cushions and sewing guidance. |
| `scripts/` | Asset synchronization and pattern-mask generation scripts. |
| `ART_ASSETS.md` | Record of art asset integration and maintenance. |
| `art-asset-map.json` | Mapping of source assets to packaged paths and checksums. |
| `project.config.json` | Root Mini Program project configuration and AppID. |
| `project.private.config.json` | Root private/local project settings. |
| `html presentation 1/` | Earlier HTML presentation/prototype and its local assets. |
| `html presentation 2/` | React/Vite presentation prototype. |

## 5. Team Contributions

| Team Member | Role | Responsibilities | Contributions |
| --- | --- | --- | --- |
| **XI Yushen** | Project Lead | Coding, 3D Modeling, Bug Fixing | Created 7 3D models and led the development of the project in collaboration with other team members. |
| **QI Wenzhen** | Team Member | UI/UX Design, Sewing Guide Design, User Testing, Documentation | Developed the sewing-themed IP and navigation design, and collaborated with team members on the app's UI/UX design. |
| **CHEN Sirui** | Team Member | Coding, 3D Modeling, Bug Fixing | Contributed to the low-fidelity model development, created 3 3D models, and fixed bugs identified during testing. |
| **Zheng Wenrui** | Team Member | IP Image Design, UI Art Design, Prototype Development, Art Asset Integration | Co-designed the project IP image, produced prototypes and visual assets, and integrated the assets into the WeChat Mini Program. |

## 6. Project Planning & Weekly Progress

### Project Board

- Project Board: [https://github.com/orgs/sd5913/projects/20](https://github.com/orgs/sd5913/projects/20)

### Weekly Tutor Review Records

- November 5: [https://github.com/orgs/sd5913/projects/20/views/1?pane=issue&itemId=287024813](https://github.com/orgs/sd5913/projects/20/views/1?pane=issue&itemId=287024813)
- November 12: [https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024815](https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024815)
- November 19: [https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024816](https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024816)
- November 26: [https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024817](https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024817)
- December 3: **[PLACEHOLDER: Add the final tutor review record URL here.]**
- December 4: [https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024818](https://github.com/orgs/sd5913/projects/20?pane=issue&itemId=287024818)

### Weekly Progress

| Week | Delivery Focus | Completed Work | Testing Evidence | Feedback | Next Steps |
| --- | --- | --- | --- | --- | --- |
| November 5 | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] |
| November 12 | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] |
| November 19 | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] |
| November 26 | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] |
| December 3 | Final tutor review and release-readiness review | [Placeholder: add completed work] | [Placeholder: add verification and test evidence] | [Placeholder: add tutor feedback] | [Placeholder: add agreed next steps] |

## 7. Pull Requests & Code Contributions

### Pull Request

This Pull Request updates the ReBear project title and description and adds a cover image for the class showcase.

### Demo Video

Watch our project demonstration:

[**ReBear – Demo Video**](https://youtube.com/shorts/Hgv9QDeeLeU?feature=share)
