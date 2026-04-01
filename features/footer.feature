@smoke @footer
Feature: Footer Link Checking
  As a visitor to the website
  I want the footer navigation links to point to the correct pages
  So that I can navigate the site from any page

  Background:
    Given the user is on the "contact" page

  Scenario Outline: Footer links are correct
    Then the Footer "<linkName>" link points to "<linkAddress>"

    Examples:
      | linkName           | linkAddress                                          |
      | LinkedIn           | https://www.linkedin.com/in/paul-yardley-16731717/   |
      | GitHub             | https://github.com/pyardley                          |
      | Contact Me         | /contact                                             |
      | Home               | /                                                    |
      | About              | /about                                               |
      | Skills             | /skills                                              |
      | Portfolio          | /portfolio                                           |
      | Blog               | /blog                                                |
      | Resume             | /resume                                              |
      | Paul Yardley       | /                                                    |
