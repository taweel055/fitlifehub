# CLAUDE.md — FitLife Hub

## Project Overview

FitLife Hub is a personalized nutrition PDF generator for gym members using the **Serious Shift** protocol. It takes member data and InBody analysis results, calculates macronutrient targets based on Lean Body Mass (LBM), assigns scaled meal portions from a food database, and outputs branded PDF nutrition plans.

**Language:** Python 3
**Key Libraries:** pandas, python-docx, docx2pdf (optional)

## Repository Structure

```
fitlifehub/
├── generate_nutrition_pdfs.py   # Main generator script (entry point)
├── create_template.py           # One-time template creator for branded letterhead
├── requirements.txt             # Python dependencies
├── data/
│   ├── members.csv              # Member profiles (ID, name, email, goal)
│   ├── inbody.csv               # InBody analysis data (weight, BF%, LBM, BMR)
│   ├── meals_database.json      # Food items, macros per 100g, recipes, meal templates
│   └── template.docx            # Branded DOCX template with placeholders
├── output/                      # Generated PDFs (gitignored)
├── README.md
└── CLAUDE.md
```

## Architecture

The main script (`generate_nutrition_pdfs.py`) is organized into these classes:

| Class | Responsibility |
|---|---|
| `Config` | Protocol constants, file paths, meal distribution percentages |
| `MacroEngine` | Calculates TDEE, daily macros (P/C/F), and per-meal distribution |
| `MealSelector` | Loads `meals_database.json`, scales food portions to hit macro targets |
| `DocumentAssembler` | Injects calculated data into the DOCX template via placeholder replacement |
| `PDFConverter` | Converts DOCX to PDF (LibreOffice > Pandoc > docx2pdf fallback chain) |
| `NutritionPlanGenerator` | Orchestrator: loads data, runs pipeline for each member |

### Key Formulas (Serious Shift Protocol)

- **Protein** = LBM (kg) × 2.2 g
- **Fat** = LBM (kg) × 0.8 g
- **Carbs** = (TDEE - protein_cal - fat_cal) / 4, then subtract 10%
- All portions rounded to nearest 5g for practicality

### Meal Distribution

Breakfast 25%, Snack 1 10%, Lunch 30%, Snack 2 10%, Dinner 25%

### Portion Calculation

`grams_needed = (target_macro / macro_per_100g) * 100`, rounded to nearest 5g, minimum 20g.

## Common Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Generate the DOCX template (one-time setup)
python create_template.py

# Generate nutrition plans for all members
python generate_nutrition_pdfs.py

# Generate for a specific member
python generate_nutrition_pdfs.py --member M001

# Specify output directory
python generate_nutrition_pdfs.py --output ./plans

# Specify data directory
python generate_nutrition_pdfs.py --data ./custom_data
```

### PDF Conversion Dependencies

For PDF output (DOCX is always generated), install one of:
- **LibreOffice** (recommended): `apt install libreoffice`
- **Pandoc + XeLaTeX**: `apt install pandoc texlive-xetex`
- **docx2pdf**: included in requirements.txt for Windows/macOS only

If no converter is available, output remains as `.docx`.

## Data Files

### members.csv
Columns: `Member ID, First Name, Last Name, Email, Phone, Join Date, Goal`
Goals: `Fat Loss`, `Muscle Gain`, `Body Recomposition`, `Maintenance`

### inbody.csv
Columns: `Member ID, Test Date, Weight (kg), Body Fat %, Skeletal Muscle Mass (kg), BMR (kcal), Total Body Water (L), Lean Body Mass (kg)`
Joined to members.csv on `Member ID`.

### meals_database.json
Top-level keys: `proteins`, `carbohydrates`, `fats`, `vegetables`, `meal_templates`
Each food item has: `name`, `per_100g` (calories/protein/carbs/fat), `recipe`
Meal templates map meal slots to lists of food component keys.

## Conventions

- **Rounding:** All macro grams and portion sizes are rounded to the nearest 5g via `round_to_nearest_5()`.
- **Template placeholders:** The DOCX template uses `{{MEMBER_INFO_TABLE}}`, `{{MACROS_TABLE}}`, and `{{MEALS_CONTENT}}` as injection points.
- **Output naming:** `{FirstName}_{LastName}_SeriousShift_Plan.pdf`
- **Configuration:** All protocol constants live in the `Config` class — do not scatter magic numbers.
- **Goal adjustments:** Fat Loss -500 kcal, Muscle Gain +300 kcal, Body Recomposition/Maintenance +0.
- **Activity level:** Defaults to `"moderate"` (1.55× BMR) when not specified.

## Code Style

- Python 3 with type hints on function signatures
- Classes organized in clearly labeled sections with `# ===` comment dividers
- Docstrings on all public classes and methods (Google-style)
- Constants use UPPER_SNAKE_CASE in the `Config` class
- Pathlib `Path` objects for all file paths (not raw strings)
- CLI handled via `argparse` in the `main()` function

## Important Notes for AI Assistants

- **No tests exist yet.** When adding features, consider adding unit tests for `MacroEngine` and `MealSelector`.
- **No linter/formatter config exists.** If adding one, prefer `ruff` for linting and formatting.
- **The template.docx is generated, not hand-crafted.** To modify the template, edit `create_template.py` and regenerate — do not edit the binary `.docx` directly.
- **The `output/` directory is gitignored.** Never commit generated PDFs.
- **Data files are sample data.** The CSV/JSON files in `data/` contain example records for 5 members.
- **PDF conversion is best-effort.** The code gracefully falls back if no PDF converter is installed.
- **Calorie calculations are order-sensitive:** protein and fat are calculated from LBM first, carbs are the remainder minus 10%. Changing this order breaks the protocol.
