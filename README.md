# Smart Calc Suite

Build a modern, responsive, and production-quality web application called **Calci Pro**.

Project Overview:

Calci Pro is an AI-powered Smart Scientific Calculator designed for students, engineers, and professionals. It should provide much more than a normal calculator by combining scientific calculations, voice interaction, graph visualization, engineering utilities, programmer tools, and an intuitive modern user experience.

The application should have a premium, minimal, and clean interface with smooth animations, responsive layouts, and excellent usability on desktop, tablet, and mobile devices.

Tech Stack:

- React

- TypeScript

- Vite

- Tailwind CSS

- shadcn/ui

- Framer Motion

- Recharts or Plotly.js (for graphs)

- Web Speech API (Speech Recognition)

- Speech Synthesis API (Voice Output)

- Local Storage for history and settings

-------------------------------------------------------

MAIN MODULES

-------------------------------------------------------

1. Scientific Calculator

Implement a complete scientific calculator including:

Basic Operations

- Addition

- Subtraction

- Multiplication

- Division

- Percentage

- Decimal

- Positive/Negative Toggle

- Clear

- Delete

- Equals

Scientific Operations

- x²

- x³

- xʸ

- √x

- ∛x

- 1/x

- Factorial

- Absolute Value

- log

- ln

- eˣ

- 10ˣ

- sin

- cos

- tan

- asin

- acos

- atan

- π

- Euler's Number

- Parentheses

Keyboard shortcuts should work exactly like a physical calculator.

-------------------------------------------------------

2. Smart Voice Calculator

Add a microphone button.

Users should be able to speak naturally.

Examples:

"Twenty plus five"

"Square root of eighty one"

"Ten power three"

"Twenty percent of five hundred"

"Sin thirty"

"Log one hundred"

Convert speech into mathematical expressions automatically.

Display the converted expression before calculation.

Allow users to edit the expression manually.

-------------------------------------------------------

3. Voice Response

After every successful calculation, optionally read the answer aloud.

Example:

"The answer is two hundred and fifty."

Allow users to enable or disable voice output.

-------------------------------------------------------

4. Function Graph Plotter

Allow users to graph mathematical functions.

Examples:

y=x²

y=x³

y=sin(x)

y=cos(x)

y=tan(x)

y=log(x)

Users should be able to:

Zoom

Pan

Reset graph

-------------------------------------------------------

5. Engineering Unit Converter

Include:

Length

Weight

Temperature

Area

Volume

Time

Speed

Pressure

Energy

Power

Data Storage

Angle

-------------------------------------------------------

6. Programmer Calculator

Support:

Binary

Decimal

Octal

Hexadecimal

Bitwise AND

Bitwise OR

XOR

NOT

Left Shift

Right Shift

-------------------------------------------------------

7. AI Step-by-Step Explanation

This is one of the main features.

Instead of only showing the result, explain how it was calculated.

Example:

125 × 16

↓

125 × 10 = 1250

125 × 6 = 750

1250 + 750 = 2000

Display the explanation inside a beautiful expandable card.

-------------------------------------------------------

8. Smart History

Save every calculation locally.

History should include:

Expression

Answer

Date

Time

Allow:

Search

Delete

Reuse calculation

Clear all history

-------------------------------------------------------

9. Export Results

Allow users to export calculations as:

PNG

PDF

-------------------------------------------------------

10. Multi-language Voice

Support voice recognition and speech output in:

English

Hindi

Telugu

Allow users to switch languages from Settings.

-------------------------------------------------------

11. Themes

Provide multiple beautiful themes.

Light

Dark

Glassmorphism

Neon

Terminal/Hacker

Remember the selected theme using Local Storage.

-------------------------------------------------------

12. Engineering Tools

Create a separate Engineering Tools page.

Include calculators for:

CGPA to Percentage

Percentage to CGPA

BMI

GST

Simple Interest

Compound Interest

Ohm's Law

Electric Power Calculator

Resistance Calculator

Quadratic Equation Solver

Matrix Calculator (2×2)

Age Calculator

-------------------------------------------------------

DESIGN

The UI should look premium.

Use:

Rounded cards

Glass effects

Smooth hover animations

Soft shadows

Beautiful typography

Modern icons

Responsive spacing

Dark mode support

The application should feel similar to premium SaaS products.

-------------------------------------------------------

NAVIGATION

Sidebar or top navigation with:

Dashboard

Calculator

Voice Calculator

Graph Plotter

Engineering Tools

Unit Converter

Programmer Mode

History

Settings

-------------------------------------------------------

SETTINGS

Allow users to change:

Theme

Voice Language

Voice Output ON/OFF

History Preferences

-------------------------------------------------------

ACCESSIBILITY

Keyboard navigation

ARIA labels

High contrast support

Screen reader compatibility

-------------------------------------------------------

ERROR HANDLING

Show friendly messages.

Examples:

"Please enter a valid expression."

"Microphone permission denied."

"Unable to recognize speech."

Never crash the application.

-------------------------------------------------------

PERFORMANCE

Fast loading

Lazy load heavy components

Reusable React components

Custom hooks

Clean folder structure

Well-commented TypeScript

-------------------------------------------------------

PROJECT STRUCTURE

src/

components/

pages/

hooks/

utils/

services/

context/

types/

assets/

-------------------------------------------------------

README

Generate a professional README.md including:

Project Overview

Features

Tech Stack

Folder Structure

Installation

How to Run

Screenshots Placeholder

Future Scope

License

-------------------------------------------------------

GOAL

The final project should look like a polished, modern, production-ready application that is suitable for a GitHub portfolio, internship applications, and engineering placement interviews. The code should be clean, modular, scalable, and easy to understand, following React and TypeScript best practices.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1ff0dc3e-d138-48c3-a5c4-54936c26950a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
