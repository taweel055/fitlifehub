#!/usr/bin/env python3
"""
Template Creator for FitLife Hub Nutrition Plans
Creates the master template.docx with letterhead and static sections.
Run this once to generate the template file.
"""

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT


def create_template():
    """Create the master template document with letterhead and static sections."""
    doc = Document()

    # Set up document margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)

    # =========================================================================
    # LETTERHEAD / HEADER
    # =========================================================================

    # Company Name
    header = doc.add_paragraph()
    header_run = header.add_run("FITLIFE HUB")
    header_run.bold = True
    header_run.font.size = Pt(28)
    header_run.font.color.rgb = RGBColor(0, 102, 51)  # Dark green
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # Tagline
    tagline = doc.add_paragraph()
    tagline_run = tagline.add_run("Transform Your Body. Transform Your Life.")
    tagline_run.italic = True
    tagline_run.font.size = Pt(12)
    tagline_run.font.color.rgb = RGBColor(102, 102, 102)
    tagline.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # Contact info
    contact = doc.add_paragraph()
    contact_run = contact.add_run("📍 Dubai Marina, UAE | 📞 +971 4 123 4567 | ✉ info@fitlifehub.ae")
    contact_run.font.size = Pt(10)
    contact_run.font.color.rgb = RGBColor(102, 102, 102)
    contact.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # Divider line
    divider = doc.add_paragraph()
    divider_run = divider.add_run("─" * 70)
    divider_run.font.color.rgb = RGBColor(0, 102, 51)
    divider.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # =========================================================================
    # DOCUMENT TITLE
    # =========================================================================

    doc.add_paragraph()  # Spacing

    title = doc.add_paragraph()
    title_run = title.add_run("SERIOUS SHIFT NUTRITION PLAN")
    title_run.bold = True
    title_run.font.size = Pt(20)
    title_run.font.color.rgb = RGBColor(0, 51, 102)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_paragraph()  # Spacing

    # =========================================================================
    # WELCOME MESSAGE (Static Section)
    # =========================================================================

    welcome_title = doc.add_paragraph()
    welcome_title_run = welcome_title.add_run("Welcome to Your Transformation Journey")
    welcome_title_run.bold = True
    welcome_title_run.font.size = Pt(14)
    welcome_title_run.font.color.rgb = RGBColor(0, 102, 51)

    welcome_text = doc.add_paragraph()
    welcome_content = """Congratulations on taking the first step towards a healthier, stronger you! This personalized nutrition plan has been carefully crafted based on your InBody analysis and fitness goals.

The Serious Shift Protocol is designed to optimize your body composition through precise macro-nutrient timing and portion control. Your plan is calculated using your Lean Body Mass (LBM) to ensure you're fueling your muscles while managing body fat effectively.

Remember: Consistency is key. Follow this plan for at least 4-6 weeks before making adjustments. Trust the process, and the results will follow."""
    welcome_text.add_run(welcome_content)
    welcome_text.paragraph_format.space_after = Pt(12)

    # =========================================================================
    # MEMBER INFO PLACEHOLDER
    # =========================================================================

    member_title = doc.add_paragraph()
    member_title_run = member_title.add_run("Your Profile")
    member_title_run.bold = True
    member_title_run.font.size = Pt(14)
    member_title_run.font.color.rgb = RGBColor(0, 102, 51)

    # Placeholder for member info table
    member_placeholder = doc.add_paragraph()
    member_placeholder.add_run("{{MEMBER_INFO_TABLE}}")
    member_placeholder.paragraph_format.space_after = Pt(12)

    # =========================================================================
    # DAILY MACROS PLACEHOLDER
    # =========================================================================

    macros_title = doc.add_paragraph()
    macros_title_run = macros_title.add_run("Your Daily Macro Targets")
    macros_title_run.bold = True
    macros_title_run.font.size = Pt(14)
    macros_title_run.font.color.rgb = RGBColor(0, 102, 51)

    # Placeholder for macros table
    macros_placeholder = doc.add_paragraph()
    macros_placeholder.add_run("{{MACROS_TABLE}}")
    macros_placeholder.paragraph_format.space_after = Pt(12)

    # =========================================================================
    # MEALS SECTION PLACEHOLDER
    # =========================================================================

    meals_title = doc.add_paragraph()
    meals_title_run = meals_title.add_run("Your Daily Meal Plan")
    meals_title_run.bold = True
    meals_title_run.font.size = Pt(14)
    meals_title_run.font.color.rgb = RGBColor(0, 102, 51)

    # Placeholder for meals content
    meals_placeholder = doc.add_paragraph()
    meals_placeholder.add_run("{{MEALS_CONTENT}}")
    meals_placeholder.paragraph_format.space_after = Pt(12)

    # =========================================================================
    # SUPPLEMENTS SECTION (Static)
    # =========================================================================

    doc.add_page_break()

    supps_title = doc.add_paragraph()
    supps_title_run = supps_title.add_run("Recommended Supplements")
    supps_title_run.bold = True
    supps_title_run.font.size = Pt(14)
    supps_title_run.font.color.rgb = RGBColor(0, 102, 51)

    supplements = [
        ("Whey Protein Isolate", "25-30g post-workout or to meet daily protein goals"),
        ("Creatine Monohydrate", "5g daily, preferably post-workout with carbs"),
        ("Omega-3 Fish Oil", "2-3g daily with meals for joint health and recovery"),
        ("Vitamin D3", "2000-4000 IU daily, especially if limited sun exposure"),
        ("Magnesium", "200-400mg before bed for sleep quality and recovery"),
        ("Multivitamin", "1 tablet daily with breakfast as nutritional insurance"),
    ]

    for supp_name, supp_desc in supplements:
        supp_para = doc.add_paragraph(style='List Bullet')
        supp_name_run = supp_para.add_run(f"{supp_name}: ")
        supp_name_run.bold = True
        supp_para.add_run(supp_desc)

    doc.add_paragraph()  # Spacing

    # =========================================================================
    # TIPS SECTION (Static)
    # =========================================================================

    tips_title = doc.add_paragraph()
    tips_title_run = tips_title.add_run("Pro Tips for Success")
    tips_title_run.bold = True
    tips_title_run.font.size = Pt(14)
    tips_title_run.font.color.rgb = RGBColor(0, 102, 51)

    tips = [
        "Meal Prep Sunday: Prepare your proteins and carbs for the week ahead. This saves time and ensures you stay on track.",
        "Hydration: Drink at least 3-4 liters of water daily. Add 500ml for every hour of exercise.",
        "Timing Matters: Consume your largest carb portion around your workout window for optimal energy and recovery.",
        "Track Everything: Use a food scale and tracking app for the first 2 weeks to build accuracy and awareness.",
        "Sleep Priority: Aim for 7-9 hours of quality sleep. This is when muscle repair and fat burning peak.",
        "Flexible Dieting: You can swap proteins for proteins, carbs for carbs. The key is hitting your daily macro targets.",
        "Cheat Meals: One controlled cheat meal per week is allowed. Keep it within 500 extra calories of your daily target.",
        "Listen to Your Body: If you feel constantly fatigued, we may need to adjust your plan. Contact your coach.",
    ]

    for tip in tips:
        tip_para = doc.add_paragraph(style='List Bullet')
        tip_para.add_run(tip)

    doc.add_paragraph()  # Spacing

    # =========================================================================
    # FOOTER / DISCLAIMER
    # =========================================================================

    divider2 = doc.add_paragraph()
    divider2_run = divider2.add_run("─" * 70)
    divider2_run.font.color.rgb = RGBColor(0, 102, 51)
    divider2.alignment = WD_ALIGN_PARAGRAPH.CENTER

    disclaimer = doc.add_paragraph()
    disclaimer_text = """This nutrition plan is personalized based on your InBody analysis and fitness goals. Individual results may vary.
Consult with a healthcare professional before starting any new diet or exercise program.
For questions or adjustments, contact your FitLife Hub coach.

© 2024 FitLife Hub. All rights reserved."""
    disclaimer_run = disclaimer.add_run(disclaimer_text)
    disclaimer_run.font.size = Pt(9)
    disclaimer_run.font.color.rgb = RGBColor(128, 128, 128)
    disclaimer.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # Save the template
    doc.save("data/template.docx")
    print("✅ Template created successfully: data/template.docx")


if __name__ == "__main__":
    create_template()
