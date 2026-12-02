import os
import re

base_dir = r"C:\Users\ashri\OneDrive\Desktop\Apex_AI\apex-ui\src"

# Fix Header.tsx
header_path = os.path.join(base_dir, "components/layout/Header.tsx")
with open(header_path, 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace("const { theme, setTheme, isDarkMode } = useTheme();", "const { theme, setTheme } = useTheme();")
with open(header_path, 'w', encoding='utf-8') as f:
    f.write(content)

# Fix Dashboard.tsx
dashboard_path = os.path.join(base_dir, "pages/Dashboard.tsx")
with open(dashboard_path, 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace("Mic, ArrowRight, Brain, Clock, Target, Flame", "Mic, ArrowRight, Brain, Target, Flame")
with open(dashboard_path, 'w', encoding='utf-8') as f:
    f.write(content)

# Fix Translate.tsx
translate_path = os.path.join(base_dir, "pages/Translate.tsx")
with open(translate_path, 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace("ArrowRightLeft, Copy, Trash2, Volume2", "ArrowRightLeft, Copy, Volume2")
with open(translate_path, 'w', encoding='utf-8') as f:
    f.write(content)

# Fix ThemeContext.tsx
theme_path = os.path.join(base_dir, "theme/ThemeContext.tsx")
with open(theme_path, 'r', encoding='utf-8') as f:
    content = f.read()
content = content.replace("import { createContext, useContext, useEffect, useState, ReactNode } from 'react';", "import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';")
with open(theme_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("TS errors fixed.")
