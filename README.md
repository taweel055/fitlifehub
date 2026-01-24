# FitLife Hub - Serious Shift Nutrition Plan Generator

Automated personalized nutrition PDF generator for gym members using the Serious Shift protocol.

## Overview

This tool generates personalized nutrition plans based on:
- Member data (from `members.csv`)
- InBody analysis results (from `inbody.csv`)
- Meal database with recipes (from `meals_database.json`)
- Branded template (from `template.docx`)

## The Serious Shift Protocol

The macro calculation formula:
- **Protein**: LBM × 2.2 g/kg (Lean Body Mass based)
- **Fat**: LBM × 0.8 g/kg (Lean Body Mass based)
- **Carbs**: Remaining calories after P&F, minus 10%

All portions are rounded to the nearest 5g for practicality.

## Installation

```bash
pip install -r requirements.txt
```

For PDF conversion, install one of:
- **LibreOffice** (recommended): `apt install libreoffice`
- **Pandoc**: `apt install pandoc texlive-xetex`

## Usage

### 1. Generate the template first (one-time setup):

```bash
python create_template.py
```

### 2. Generate nutrition plans:

```bash
# Generate for all members
python generate_nutrition_pdfs.py

# Generate for a specific member
python generate_nutrition_pdfs.py --member M001

# Specify output directory
python generate_nutrition_pdfs.py --output ./plans
```

## Project Structure

```
fitlifehub/
├── data/
│   ├── members.csv          # Member information
│   ├── inbody.csv           # InBody analysis data
│   ├── meals_database.json  # Food items and recipes
│   └── template.docx        # Branded template
├── output/                   # Generated PDFs
├── create_template.py        # Template generator
├── generate_nutrition_pdfs.py # Main generator script
├── requirements.txt
└── README.md
```

## Data Files

### members.csv
| Column | Description |
|--------|-------------|
| Member ID | Unique identifier |
| First Name | Member's first name |
| Last Name | Member's last name |
| Email | Contact email |
| Goal | Fat Loss / Muscle Gain / Body Recomposition |

### inbody.csv
| Column | Description |
|--------|-------------|
| Member ID | Links to members.csv |
| Weight (kg) | Total body weight |
| Body Fat % | Body fat percentage |
| Lean Body Mass (kg) | LBM for calculations |
| BMR (kcal) | Basal Metabolic Rate |

### meals_database.json
Contains food items organized by category (proteins, carbs, fats, vegetables) with:
- Macros per 100g
- Recipe/preparation instructions
- Meal templates for each meal slot

## Output

Generated files are named: `{FirstName}_{LastName}_SeriousShift_Plan.pdf`

Each plan includes:
- Personalized macro targets
- 5 daily meals with exact portions
- Recipe instructions for each item
- Supplement recommendations
- Pro tips for success
