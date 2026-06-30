# check.py
with open("src/App.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

stack = []
for idx, line in enumerate(lines):
    # simple brace balancer
    for char in line:
        if char == '{':
            stack.append(('{', idx + 1))
        elif char == '}':
            if stack:
                stack.pop()
            else:
                print(f"Extra closing brace '}}' on line {idx + 1}")

print("Curly brace count check complete. Remaining in stack:", len(stack))
if stack:
    print("Some unclosed braces:")
    for item in stack[-10:]:
        print(item)
