@smoke @home
Feature: Home Page Link Checking
  As a visitor to the website
  I want the home page call-to-action links to point to the correct pages
  So that I can quickly access key sections of the site

  Background:
    Given the user is on the "home" page

  Scenario Outline: Home Page links are correct
    Then the home page section "<section>" "<linkName>" link points to "<linkAddress>"

    Examples:
      | section | linkName           | linkAddress        |
      | 1       | View My Work       | /portfolio         |
      | 1       | Download CV        | /resume            |
      | 1       | Get in Touch       | /contact           |
      | 4       | Get in Touch       | /contact           |
      | 4       | See My Work        | /portfolio         |
