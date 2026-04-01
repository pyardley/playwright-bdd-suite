@smoke @blog
Feature: Blog Page Link Checking
  As a visitor to the website
  I want blog article links to navigate to the correct articles
  So that I can read the content I am interested in

  Scenario: Blog links are correct
    Given the user is on the "Blog" page
    Then all the article links work
