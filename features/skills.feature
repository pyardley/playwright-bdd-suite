@smoke @skills
Feature: Skills Page
  As a visitor to the website
  I want to view the Skills page
  So that I can see the site owner's technical capabilities

  Scenario: Skills page loads successfully
    Given the user is on the "skills" page
    Then the page title contains "Skills & Expertise"
