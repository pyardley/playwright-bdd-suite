@smoke @portfolio
Feature: Portfolio Page Link Checking
  As a visitor to the website
  I want portfolio project links to navigate to the correct project pages
  So that I can view details of each project

  Scenario: Portfolio links are correct
    Given the user is on the "portfolio" page
    Then all the article links work
