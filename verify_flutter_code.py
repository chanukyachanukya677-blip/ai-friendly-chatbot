import os
import re

def check_brackets_and_semicolons(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Basic brackets/braces syntax verification
    open_braces = content.count('{')
    close_braces = content.count('}')
    open_parens = content.count('(')
    close_parens = content.count(')')
    open_brackets = content.count('[')
    close_brackets = content.count(']')

    issues = []
    if open_braces != close_braces:
        issues.append(f"Mismatch in curly braces {{}}: {open_braces} open vs {close_braces} close")
    if open_parens != close_parens:
        issues.append(f"Mismatch in parentheses (): {open_parens} open vs {close_parens} close")
    if open_brackets != close_brackets:
        issues.append(f"Mismatch in square brackets []: {open_brackets} open vs {close_brackets} close")

    # Basic semicolon check (rough heuristic for missing semicolons on declarations/imports)
    lines = content.split('\n')
    for idx, line in enumerate(lines, 1):
        line_strip = line.strip()
        # Exclude comments, annotations, empty lines, imports/statements blocks opening, controls
        if (line_strip.startswith('import') or line_strip.startswith('export')) and not line_strip.endswith(';'):
            issues.append(f"Line {idx}: Import statement missing trailing semicolon.")
        
    return issues

def verify_foundation_scope():
    lib_path = r"c:\Users\lucky\OneDrive\Desktop\Mood Mingle\lib"
    all_files = []
    for root, dirs, files in os.walk(lib_path):
        for file in files:
            if file.endswith('.dart'):
                all_files.append(os.path.join(root, file))

    print(f"Found {len(all_files)} Dart files in lib/")
    has_issues = False

    for file_path in all_files:
        rel_path = os.path.relpath(file_path, lib_path)
        print(f"Analyzing {rel_path}...")
        
        # Check standard brackets and semicolons
        syntax_issues = check_brackets_and_semicolons(file_path)
        if syntax_issues:
            has_issues = True
            for issue in syntax_issues:
                print(f"[SYNTAX ERROR] in {rel_path}: {issue}")

        # Check for scope violations: ensuring no un-approved feature UI/Logic folder is referenced
        with open(file_path, 'r', encoding='utf-8') as f:
            file_content = f.read()
            
            # Allow 'splash', 'onboarding', and 'home' for Module-2, block others
            forbidden_modules = ["features/auth", "features/chat", "features/memory", "features/reports", "features/settings"]
            for forbidden in forbidden_modules:
                if forbidden in file_content:
                    print(f"[SCOPE VIOLATION] in {rel_path}: Found reference to {forbidden} which is blocked in Module-2.")
                    has_issues = True

    if not has_issues:
        print("[SUCCESS] Code check complete. No syntax mismatches or scope violations found!")
        return True
    else:
        print("[FAILED] Code check failed. Please resolve the errors above.")
        return False

if __name__ == "__main__":
    verify_foundation_scope()
