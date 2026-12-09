\# Nautilus Inclinometer – System Architecture



\## 1. Overview



Nautilus Inclinometer (G0562) is a browser-based submarine exploration game developed using HTML5, CSS3 and JavaScript.



\## 2. Application Structure



The application is organized into three main components:



\- \*\*index.html:\*\* Defines the game layout, canvas, menus, HUD and interface elements.

\- \*\*style.css:\*\* Controls visual styling, layout, responsiveness and interface appearance.

\- \*\*main.js:\*\* Implements game logic, rendering, submarine physics, interactions and gameplay systems.



\## 3. Rendering Layer



The HTML5 Canvas provides the primary game rendering surface.



JavaScript draws the underwater environment, submarine, obstacles, visual effects and gameplay indicators.



\## 4. Gameplay Layer



The gameplay system manages:



\- Submarine movement and physics.

\- Collision and damage handling.

\- Oxygen and hull status.

\- Boost and sonar interactions.

\- Level progression and environmental events.



\## 5. User Interface Layer



The interface provides the main menu, level selection, garage, controls, settings, pause screen and gameplay HUD.



\## 6. Data Persistence



Browser local storage is used to retain supported player progress, including relevant customization, upgrade and game-state information.



\## 7. Execution Flow



1\. The browser loads index.html.

2\. The stylesheet is applied.

3\. JavaScript initializes the game.

4\. The Canvas renders the game world.

5\. User input controls gameplay.

6\. Supported progress is saved through browser storage.



\## 8. Technology Stack



\- HTML5

\- CSS3

\- JavaScript

\- HTML5 Canvas

\- Browser Local Storage

\- Git and GitHub Pages



\## 9. Deployment



The project is hosted using GitHub Pages and can be accessed through its public repository deployment.

