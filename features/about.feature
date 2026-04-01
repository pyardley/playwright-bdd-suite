@smoke @about
Feature: About Page
  As a visitor to the website
  I want to view the About page
  So that I can learn more about the site owner

  Scenario: About page loads successfully
    Given the user is on the "about" page
    Then the page title contains "About"
