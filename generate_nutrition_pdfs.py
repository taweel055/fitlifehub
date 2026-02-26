#!/usr/bin/env python3
"""
Serious Shift Nutrition Plan Generator
========================================
Generates personalized nutrition PDFs for gym members using the Serious Shift protocol.

Usage:
    python generate_nutrition_pdfs.py                    # Generate for all members
    python generate_nutrition_pdfs.py --member M001     # Generate for specific member
    python generate_nutrition_pdfs.py --output ./plans  # Specify output directory

Author: FitLife Hub
"""

import argparse
import json
import os
import subprocess
import sys
from copy import deepcopy
from datetime import datetime
from pathlib import Path

import pandas as pd
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT


# =============================================================================
# CONFIGURATION
# =============================================================================

class Config:
    """Configuration settings for the Serious Shift protocol."""

    # Macro multipliers (per kg of Lean Body Mass)
    PROTEIN_PER_KG_LBM = 2.2  # grams of protein per kg LBM
    FAT_PER_KG_LBM = 0.8      # grams of fat per kg LBM

    # Calorie values per gram
    CALORIES_PER_GRAM_PROTEIN = 4
    CALORIES_PER_GRAM_CARB = 4
    CALORIES_PER_GRAM_FAT = 9

    # Carb reduction percentage
    CARB_REDUCTION_PERCENT = 10  # Carbs = remainder - 10%

    # Activity multipliers for TDEE
    ACTIVITY_MULTIPLIERS = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "very_active": 1.9
    }

    # Goal adjustments (calorie surplus/deficit)
    GOAL_ADJUSTMENTS = {
        "Fat Loss": -500,
        "Muscle Gain": 300,
        "Body Recomposition": 0,
        "Maintenance": 0
    }

    # Meal distribution (percentage of daily macros)
    MEAL_DISTRIBUTION = {
        "breakfast": 0.25,
        "snack_1": 0.10,
        "lunch": 0.30,
        "snack_2": 0.10,
        "dinner": 0.25
    }

    # Default paths
    DATA_DIR = Path("data")
    OUTPUT_DIR = Path("output")
    MEMBERS_FILE = DATA_DIR / "members.csv"
    INBODY_FILE = DATA_DIR / "inbody.csv"
    MEALS_DB_FILE = DATA_DIR / "meals_database.json"
    TEMPLATE_FILE = DATA_DIR / "template.docx"


# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

def round_to_nearest_5(value: float) -> int:
    """Round a value to the nearest 5 for practicality."""
    return int(round(value / 5) * 5)


def calculate_grams_needed(target_macro: float, macro_per_100g: float) -> int:
    """
    Calculate grams of food needed to hit a macro target.

    Formula: (Target_Macros_for_Meal / Nutrition_per_100g) * 100

    Args:
        target_macro: Target grams of the macro (protein, carbs, or fat)
        macro_per_100g: Grams of macro per 100g of food

    Returns:
        Grams of food needed, rounded to nearest 5g
    """
    if macro_per_100g <= 0:
        return 0
    grams = (target_macro / macro_per_100g) * 100
    return round_to_nearest_5(grams)


# =============================================================================
# MACRO ENGINE
# =============================================================================

class MacroEngine:
    """
    Calculates macronutrient targets using the Serious Shift protocol.

    Formula:
    - Protein: LBM × 2.2 g/kg
    - Fat: LBM × 0.8 g/kg
    - Carbs: (TDEE - Protein_cal - Fat_cal) / 4 - 10%
    """

    def __init__(self, config: Config = None):
        self.config = config or Config()

    def calculate_tdee(self, bmr: float, activity_level: str = "moderate") -> float:
        """Calculate Total Daily Energy Expenditure."""
        multiplier = Config.ACTIVITY_MULTIPLIERS.get(activity_level, 1.55)
        return bmr * multiplier

    def calculate_macros(self, lbm: float, bmr: float, goal: str,
                         activity_level: str = "moderate") -> dict:
        """
        Calculate daily macro targets based on LBM and goal.

        Args:
            lbm: Lean Body Mass in kg
            bmr: Basal Metabolic Rate in kcal
            goal: Fitness goal (Fat Loss, Muscle Gain, etc.)
            activity_level: Activity level for TDEE calculation

        Returns:
            Dictionary with macro targets and calorie breakdown
        """
        # Calculate TDEE and adjust for goal
        tdee = self.calculate_tdee(bmr, activity_level)
        goal_adjustment = Config.GOAL_ADJUSTMENTS.get(goal, 0)
        target_calories = tdee + goal_adjustment

        # Calculate protein (based on LBM)
        protein_grams = lbm * Config.PROTEIN_PER_KG_LBM
        protein_calories = protein_grams * Config.CALORIES_PER_GRAM_PROTEIN

        # Calculate fat (based on LBM)
        fat_grams = lbm * Config.FAT_PER_KG_LBM
        fat_calories = fat_grams * Config.CALORIES_PER_GRAM_FAT

        # Calculate carbs (remainder minus 10%)
        remaining_calories = target_calories - protein_calories - fat_calories
        carb_calories_before_reduction = max(0, remaining_calories)
        carb_calories = carb_calories_before_reduction * (1 - Config.CARB_REDUCTION_PERCENT / 100)
        carb_grams = carb_calories / Config.CALORIES_PER_GRAM_CARB

        # Round all values
        protein_grams = round_to_nearest_5(protein_grams)
        fat_grams = round_to_nearest_5(fat_grams)
        carb_grams = round_to_nearest_5(carb_grams)

        # Recalculate actual calories
        actual_calories = (
            protein_grams * Config.CALORIES_PER_GRAM_PROTEIN +
            carb_grams * Config.CALORIES_PER_GRAM_CARB +
            fat_grams * Config.CALORIES_PER_GRAM_FAT
        )

        return {
            "calories": round(actual_calories),
            "protein": protein_grams,
            "carbs": carb_grams,
            "fat": fat_grams,
            "tdee": round(tdee),
            "goal_adjustment": goal_adjustment
        }

    def distribute_macros_by_meal(self, daily_macros: dict) -> dict:
        """
        Distribute daily macros across meals based on meal distribution config.

        Returns:
            Dictionary with macro targets for each meal
        """
        meal_macros = {}

        for meal_name, percentage in Config.MEAL_DISTRIBUTION.items():
            meal_macros[meal_name] = {
                "protein": round_to_nearest_5(daily_macros["protein"] * percentage),
                "carbs": round_to_nearest_5(daily_macros["carbs"] * percentage),
                "fat": round_to_nearest_5(daily_macros["fat"] * percentage),
                "calories": round(daily_macros["calories"] * percentage)
            }

        return meal_macros


# =============================================================================
# MEAL SELECTOR
# =============================================================================

class MealSelector:
    """
    Selects and scales meals based on macro targets using meals_database.json.
    """

    def __init__(self, meals_db_path: Path):
        with open(meals_db_path, 'r') as f:
            self.meals_db = json.load(f)
        self.meal_templates = self.meals_db.get("meal_templates", {})

    def get_food_item(self, food_key: str) -> dict:
        """Look up a food item from the database."""
        for category in ["proteins", "carbohydrates", "fats", "vegetables"]:
            if food_key in self.meals_db.get(category, {}):
                return self.meals_db[category][food_key]
        return None

    def calculate_portion(self, food_item: dict, target_macro: str,
                          target_grams: float) -> dict:
        """
        Calculate portion size for a food item to hit a macro target.

        Args:
            food_item: Food item from database
            target_macro: Which macro to target ('protein', 'carbs', 'fat')
            target_grams: Target grams of that macro

        Returns:
            Portion info with grams and full macro breakdown
        """
        macro_per_100g = food_item["per_100g"].get(target_macro, 0)

        if macro_per_100g <= 0:
            # If this food doesn't have the target macro, calculate based on serving
            portion_grams = 100  # Default portion
        else:
            portion_grams = calculate_grams_needed(target_grams, macro_per_100g)

        # Ensure minimum portion of 20g
        portion_grams = max(20, portion_grams)

        # Calculate all macros for this portion
        multiplier = portion_grams / 100

        return {
            "name": food_item["name"],
            "portion_grams": portion_grams,
            "calories": round(food_item["per_100g"]["calories"] * multiplier),
            "protein": round(food_item["per_100g"]["protein"] * multiplier, 1),
            "carbs": round(food_item["per_100g"]["carbs"] * multiplier, 1),
            "fat": round(food_item["per_100g"]["fat"] * multiplier, 1),
            "recipe": food_item.get("recipe", "")
        }

    def build_meal(self, meal_template_key: str, meal_macros: dict) -> dict:
        """
        Build a complete meal with scaled portions based on macro targets.

        Args:
            meal_template_key: Key for meal template (breakfast, lunch, etc.)
            meal_macros: Target macros for this meal

        Returns:
            Complete meal with portions and recipes
        """
        template = self.meal_templates.get(meal_template_key)
        if not template:
            return None

        components = template.get("components", [])
        meal = {
            "name": template["name"],
            "description": template["description"],
            "items": [],
            "totals": {"calories": 0, "protein": 0, "carbs": 0, "fat": 0}
        }

        # Determine primary macro source for each component
        # Proteins target protein, carbs target carbs, fats target fat
        protein_sources = []
        carb_sources = []
        fat_sources = []

        for comp_key in components:
            food_item = self.get_food_item(comp_key)
            if not food_item:
                continue

            macros = food_item["per_100g"]

            # Categorize by dominant macro
            if macros["protein"] > macros["carbs"] and macros["protein"] > macros["fat"]:
                protein_sources.append((comp_key, food_item))
            elif macros["carbs"] > macros["protein"] and macros["carbs"] > macros["fat"]:
                carb_sources.append((comp_key, food_item))
            else:
                fat_sources.append((comp_key, food_item))

        # Distribute macros among sources
        protein_per_source = meal_macros["protein"] / max(1, len(protein_sources))
        carb_per_source = meal_macros["carbs"] / max(1, len(carb_sources))
        fat_per_source = meal_macros["fat"] / max(1, len(fat_sources))

        # Calculate portions for protein sources
        for comp_key, food_item in protein_sources:
            portion = self.calculate_portion(food_item, "protein", protein_per_source)
            meal["items"].append(portion)
            for macro in ["calories", "protein", "carbs", "fat"]:
                meal["totals"][macro] += portion[macro]

        # Calculate portions for carb sources
        for comp_key, food_item in carb_sources:
            portion = self.calculate_portion(food_item, "carbs", carb_per_source)
            meal["items"].append(portion)
            for macro in ["calories", "protein", "carbs", "fat"]:
                meal["totals"][macro] += portion[macro]

        # Calculate portions for fat sources
        for comp_key, food_item in fat_sources:
            portion = self.calculate_portion(food_item, "fat", fat_per_source)
            meal["items"].append(portion)
            for macro in ["calories", "protein", "carbs", "fat"]:
                meal["totals"][macro] += portion[macro]

        # Round totals
        meal["totals"]["protein"] = round(meal["totals"]["protein"])
        meal["totals"]["carbs"] = round(meal["totals"]["carbs"])
        meal["totals"]["fat"] = round(meal["totals"]["fat"])

        return meal

    def generate_daily_meals(self, daily_macros: dict) -> dict:
        """Generate a complete day's meals based on daily macro targets."""
        macro_engine = MacroEngine()
        meal_macro_dist = macro_engine.distribute_macros_by_meal(daily_macros)

        daily_meals = {}
        for meal_key in Config.MEAL_DISTRIBUTION.keys():
            meal = self.build_meal(meal_key, meal_macro_dist[meal_key])
            if meal:
                daily_meals[meal_key] = meal

        return daily_meals


# =============================================================================
# DOCUMENT ASSEMBLER
# =============================================================================

class DocumentAssembler:
    """
    Assembles the final document by injecting calculated data into the template.
    """

    def __init__(self, template_path: Path):
        self.template_path = template_path

    def create_member_info_table(self, doc: Document, member: dict,
                                  inbody: dict) -> None:
        """Create and insert the member info table."""
        table = doc.add_table(rows=4, cols=2)
        table.style = 'Table Grid'

        info = [
            ("Name", f"{member['First Name']} {member['Last Name']}"),
            ("Goal", member['Goal']),
            ("Weight", f"{inbody['Weight (kg)']} kg"),
            ("Lean Body Mass", f"{inbody['Lean Body Mass (kg)']} kg"),
        ]

        for i, (label, value) in enumerate(info):
            row = table.rows[i]
            row.cells[0].text = label
            row.cells[0].paragraphs[0].runs[0].bold = True
            row.cells[1].text = str(value)

    def create_macros_table(self, doc: Document, macros: dict) -> None:
        """Create and insert the daily macros table."""
        table = doc.add_table(rows=2, cols=4)
        table.style = 'Table Grid'

        # Headers
        headers = ["Calories", "Protein", "Carbs", "Fat"]
        for i, header in enumerate(headers):
            cell = table.rows[0].cells[i]
            cell.text = header
            cell.paragraphs[0].runs[0].bold = True
            cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER

        # Values
        values = [
            f"{macros['calories']} kcal",
            f"{macros['protein']}g",
            f"{macros['carbs']}g",
            f"{macros['fat']}g"
        ]
        for i, value in enumerate(values):
            cell = table.rows[1].cells[i]
            cell.text = value
            cell.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER

    def add_meal_section(self, doc: Document, meal_name: str,
                         meal_data: dict) -> None:
        """Add a meal section with portions and recipe."""
        # Meal title
        title = doc.add_paragraph()
        title_run = title.add_run(f"🍽️ {meal_data['name']}")
        title_run.bold = True
        title_run.font.size = Pt(12)
        title_run.font.color.rgb = RGBColor(0, 51, 102)

        # Meal description
        desc = doc.add_paragraph()
        desc.add_run(meal_data['description']).italic = True

        # Create portions table
        table = doc.add_table(rows=len(meal_data['items']) + 2, cols=5)
        table.style = 'Table Grid'

        # Headers
        headers = ["Food Item", "Portion", "Protein", "Carbs", "Fat"]
        for i, header in enumerate(headers):
            cell = table.rows[0].cells[i]
            cell.text = header
            cell.paragraphs[0].runs[0].bold = True

        # Food items
        for row_idx, item in enumerate(meal_data['items'], start=1):
            row = table.rows[row_idx]
            row.cells[0].text = item['name']
            row.cells[1].text = f"{item['portion_grams']}g"
            row.cells[2].text = f"{item['protein']}g"
            row.cells[3].text = f"{item['carbs']}g"
            row.cells[4].text = f"{item['fat']}g"

        # Totals row
        totals_row = table.rows[-1]
        totals_row.cells[0].text = "TOTAL"
        totals_row.cells[0].paragraphs[0].runs[0].bold = True
        totals_row.cells[1].text = ""
        totals_row.cells[2].text = f"{meal_data['totals']['protein']}g"
        totals_row.cells[3].text = f"{meal_data['totals']['carbs']}g"
        totals_row.cells[4].text = f"{meal_data['totals']['fat']}g"
        for cell in totals_row.cells:
            if cell.paragraphs[0].runs:
                cell.paragraphs[0].runs[0].bold = True

        # Recipes
        doc.add_paragraph()
        recipe_title = doc.add_paragraph()
        recipe_title.add_run("Preparation:").bold = True

        for item in meal_data['items']:
            if item.get('recipe'):
                recipe_para = doc.add_paragraph(style='List Bullet')
                recipe_para.add_run(f"{item['name']}: ").bold = True
                recipe_para.add_run(item['recipe'])

        doc.add_paragraph()  # Spacing

    def assemble_document(self, member: dict, inbody: dict,
                          macros: dict, meals: dict) -> Document:
        """
        Assemble the complete document from template with calculated data.
        """
        # Load template
        doc = Document(self.template_path)

        # Find and replace placeholders
        for para in doc.paragraphs:
            if "{{MEMBER_INFO_TABLE}}" in para.text:
                para.clear()
                self.create_member_info_table(doc, member, inbody)
                # Move table to correct position
                table = doc.tables[-1]
                para._element.addnext(table._element)

            elif "{{MACROS_TABLE}}" in para.text:
                para.clear()
                self.create_macros_table(doc, macros)
                table = doc.tables[-1]
                para._element.addnext(table._element)

            elif "{{MEALS_CONTENT}}" in para.text:
                para.clear()
                # Add each meal section
                meal_order = ["breakfast", "snack_1", "lunch", "snack_2", "dinner"]
                for meal_key in meal_order:
                    if meal_key in meals:
                        self.add_meal_section(doc, meal_key, meals[meal_key])

        return doc


# =============================================================================
# PDF CONVERTER
# =============================================================================

class PDFConverter:
    """Converts DOCX files to PDF using available tools."""

    @staticmethod
    def convert_with_libreoffice(docx_path: Path, output_dir: Path) -> Path:
        """Convert DOCX to PDF using LibreOffice."""
        try:
            result = subprocess.run([
                "libreoffice", "--headless", "--convert-to", "pdf",
                "--outdir", str(output_dir),
                str(docx_path)
            ], capture_output=True, text=True, timeout=60)

            if result.returncode == 0:
                pdf_path = output_dir / docx_path.with_suffix('.pdf').name
                return pdf_path
        except (subprocess.TimeoutExpired, FileNotFoundError):
            pass
        return None

    @staticmethod
    def convert_with_pandoc(docx_path: Path, pdf_path: Path) -> Path:
        """Convert DOCX to PDF using Pandoc."""
        try:
            result = subprocess.run([
                "pandoc", str(docx_path),
                "-o", str(pdf_path),
                "--pdf-engine=xelatex"
            ], capture_output=True, text=True, timeout=60)

            if result.returncode == 0:
                return pdf_path
        except (subprocess.TimeoutExpired, FileNotFoundError):
            pass
        return None

    @staticmethod
    def convert_with_docx2pdf(docx_path: Path, pdf_path: Path) -> Path:
        """Convert DOCX to PDF using docx2pdf (Windows/Mac)."""
        try:
            from docx2pdf import convert
            convert(str(docx_path), str(pdf_path))
            return pdf_path
        except ImportError:
            pass
        return None

    @classmethod
    def convert(cls, docx_path: Path, output_dir: Path) -> Path:
        """
        Convert DOCX to PDF using the best available method.
        Falls back to keeping DOCX if no converter is available.
        """
        pdf_name = docx_path.stem + ".pdf"
        pdf_path = output_dir / pdf_name

        # Try LibreOffice first (best quality)
        result = cls.convert_with_libreoffice(docx_path, output_dir)
        if result and result.exists():
            return result

        # Try Pandoc
        result = cls.convert_with_pandoc(docx_path, pdf_path)
        if result and result.exists():
            return result

        # Try docx2pdf
        result = cls.convert_with_docx2pdf(docx_path, pdf_path)
        if result and result.exists():
            return result

        # No converter available - return DOCX path
        print(f"  ⚠️  No PDF converter found. Keeping DOCX format.")
        return docx_path


# =============================================================================
# MAIN GENERATOR
# =============================================================================

class NutritionPlanGenerator:
    """
    Main class that orchestrates the nutrition plan generation process.
    """

    def __init__(self, data_dir: Path = None, output_dir: Path = None):
        self.data_dir = data_dir or Config.DATA_DIR
        self.output_dir = output_dir or Config.OUTPUT_DIR

        # Ensure output directory exists
        self.output_dir.mkdir(parents=True, exist_ok=True)

        # Initialize components
        self.macro_engine = MacroEngine()
        self.meal_selector = MealSelector(self.data_dir / "meals_database.json")
        self.doc_assembler = DocumentAssembler(self.data_dir / "template.docx")

    def load_data(self) -> pd.DataFrame:
        """Load and merge member and InBody data."""
        members_df = pd.read_csv(self.data_dir / "members.csv")
        inbody_df = pd.read_csv(self.data_dir / "inbody.csv")

        # Merge on Member ID
        merged_df = pd.merge(members_df, inbody_df, on="Member ID", how="inner")

        return merged_df

    def generate_for_member(self, member_row: pd.Series) -> Path:
        """Generate nutrition plan for a single member."""
        member_id = member_row["Member ID"]
        member_name = f"{member_row['First Name']}_{member_row['Last Name']}"

        print(f"  Processing {member_row['First Name']} {member_row['Last Name']}...")

        # Extract member and InBody data
        member = {
            "Member ID": member_id,
            "First Name": member_row["First Name"],
            "Last Name": member_row["Last Name"],
            "Email": member_row["Email"],
            "Goal": member_row["Goal"]
        }

        inbody = {
            "Weight (kg)": member_row["Weight (kg)"],
            "Body Fat %": member_row["Body Fat %"],
            "Lean Body Mass (kg)": member_row["Lean Body Mass (kg)"],
            "BMR (kcal)": member_row["BMR (kcal)"]
        }

        # Calculate macros
        macros = self.macro_engine.calculate_macros(
            lbm=inbody["Lean Body Mass (kg)"],
            bmr=inbody["BMR (kcal)"],
            goal=member["Goal"]
        )

        print(f"    Macros: {macros['calories']}kcal | "
              f"P:{macros['protein']}g | C:{macros['carbs']}g | F:{macros['fat']}g")

        # Generate meals
        meals = self.meal_selector.generate_daily_meals(macros)

        # Assemble document
        doc = self.doc_assembler.assemble_document(member, inbody, macros, meals)

        # Save DOCX
        docx_filename = f"{member_name}_SeriousShift_Plan.docx"
        docx_path = self.output_dir / docx_filename
        doc.save(docx_path)

        # Convert to PDF
        final_path = PDFConverter.convert(docx_path, self.output_dir)

        # Clean up DOCX if PDF was created
        if final_path.suffix == ".pdf" and docx_path.exists():
            docx_path.unlink()

        print(f"    ✅ Generated: {final_path.name}")

        return final_path

    def generate_all(self, member_id: str = None) -> list:
        """
        Generate nutrition plans for all members or a specific member.

        Args:
            member_id: Optional specific member ID to generate for

        Returns:
            List of generated file paths
        """
        print("\n" + "=" * 60)
        print("🏋️  SERIOUS SHIFT NUTRITION PLAN GENERATOR")
        print("=" * 60 + "\n")

        # Load data
        print("📊 Loading member data...")
        data = self.load_data()

        if member_id:
            data = data[data["Member ID"] == member_id]
            if data.empty:
                print(f"❌ Member {member_id} not found!")
                return []

        print(f"📋 Found {len(data)} member(s) to process\n")

        generated_files = []

        for _, row in data.iterrows():
            try:
                file_path = self.generate_for_member(row)
                generated_files.append(file_path)
            except Exception as e:
                print(f"    ❌ Error: {e}")

        print("\n" + "=" * 60)
        print(f"✨ COMPLETE! Generated {len(generated_files)} nutrition plan(s)")
        print(f"📁 Output directory: {self.output_dir.absolute()}")
        print("=" * 60 + "\n")

        return generated_files


# =============================================================================
# CLI ENTRY POINT
# =============================================================================

def main():
    parser = argparse.ArgumentParser(
        description="Generate personalized nutrition PDFs using the Serious Shift protocol"
    )
    parser.add_argument(
        "--member", "-m",
        help="Generate for specific member ID only (e.g., M001)"
    )
    parser.add_argument(
        "--output", "-o",
        default="output",
        help="Output directory for generated files (default: output)"
    )
    parser.add_argument(
        "--data", "-d",
        default="data",
        help="Data directory containing input files (default: data)"
    )

    args = parser.parse_args()

    generator = NutritionPlanGenerator(
        data_dir=Path(args.data),
        output_dir=Path(args.output)
    )

    generator.generate_all(member_id=args.member)


if __name__ == "__main__":
    main()
