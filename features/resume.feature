@smoke @resume
Feature: User Resume page
  As a visitor to the website
  I want to download the resume as a PDF
  So that I can review it offline

  Scenario: Download the resume successfully
    Given the user is on the "resume" page
    When the user clicks the "Download PDF" link
    Then the resume file should be downloaded successfully
