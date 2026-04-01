@smoke @header
Feature: Header Link Checking
  As a visitor to the website
  I want the header navigation links to point to the correct pages
  So that I can navigate the site using the main menu

  Background:
    Given the user is on the "contact" page

  Scenario Outline: Header links are correct
    Then the Header "<linkName>" link points to "<linkAddress>"

    Examples:
      | linkName           | linkAddress        |
      | Home               | /                  |
      | About              | /about             |
      | Skills             | /skills            |
      | Portfolio          | /portfolio         |
      | Blog               | /blog              |
      | Resume             | /resume            |
      | Contact            | /contact           |
      | Paul Yardley       | /                  |

  @theme
  Scenario: Defaults to light mode
    Given the user is on the "home" page
    Then theme defaults to light
