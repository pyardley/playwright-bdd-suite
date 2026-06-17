@smoke @regression @contact
Feature: User Field Verification on Contacts page and links
  As a visitor to the website
  I want the contact form to validate my input
  So that I receive clear feedback when I make mistakes

  Background:
    Given the user is on the "contact" page

  Scenario Outline: Contact Name with valid and invalid details
    When the user enters name "<name>"
    And the user clicks the Send Message button
    Then error message "<error>" should be displayed

    @smoke
    Examples:
      | name               | error             |
      | Paul               | No error expected |

    @regression
    Examples:
      | name               | error                                                                  |
      |                    | ^(?:Please )?[Ff]ill (?:in\|out) this field\.?$                        |
      | 123                | Only letters, apostrophes, hyphens and accented characters are allowed |
      | <abc               | Only letters, apostrophes, hyphens and accented characters are allowed |
      | O'Brien            | No error expected                                                      |
      | Anne-Marie         | No error expected                                                      |
      | François           | No error expected                                                      |

  Scenario Outline: Contact Email with valid and invalid details
    When the user enters name "<name>" and email "<email>"
    And the user clicks the Send Message button
    Then error message "<error>" should be displayed

    @smoke
    Examples:
      | name | email            | error             |
      | Paul | paul@example.com | No error expected |

    @regression
    Examples:
      | name   | email             | error                                                     |
      | Paul   |                   | ^(?:Please )?[Ff]ill (?:in\|out) this field\.?$           |
      | Robert | test.com          | Please enter a valid email address (e.g. you@example.com) |
      | Test   | test.com@         | Please enter a valid email address (e.g. you@example.com) |
      | Test   | test@provider@com | Please enter a valid email address (e.g. you@example.com) |
      | Paul   | user.name@test.co | No error expected                                         |

  Scenario Outline: Contact Subject with valid and invalid details
    When the user enters name "<name>" and email "<email>" and subject "<subject>"
    And the user clicks the Send Message button
    Then error message "<error>" should be displayed

    @smoke
    Examples:
      | name | email            | subject       | error             |
      | Paul | paul@example.com | Valid Subject | No error expected |

    @regression
    Examples:
      | name | email            | subject        | error                                                                           |
      | Paul | paul@example.com |                | ^(?:Please )?[Ff]ill (?:in\|out) this field\.?$                                 |
      | Paul | paul@example.com | 123            | No error expected                                                               |
      | Paul | paul@example.com | Test<>         | Only letters, numbers, apostrophes, hyphens and accented characters are allowed |
      | Paul | paul@example.com | Test!@#        | Only letters, numbers, apostrophes, hyphens and accented characters are allowed |
      | Paul | paul@example.com | L'Hôtel-résumé | No error expected                                                               |

  Scenario Outline: Contact Message with valid and invalid details
    When the user enters name "<name>" and email "<email>" and message "<message>"
    And the user clicks the Send Message button
    Then error message "<error>" should be displayed

    @smoke
    Examples:
      | name | email            | message             | error             |
      | Paul | paul@example.com | Hello, how are you? | No error expected |

    @regression
    Examples:
      | name | email            | message                                                  | error                                                                                           |
      | Paul | paul@example.com |                                                          | ^(?:Please )?[Ff]ill (?:in\|out) this field\.?$                                                 |
      | Paul | paul@example.com | <script>alert('xss')</script>                            | Your message contains characters that are not allowed. Please avoid using < > { } ` \\ \| ^ [ ] |
      | Paul | paul@example.com | Hello \{world\}                                          | Your message contains characters that are not allowed. Please avoid using < > { } ` \\ \| ^ [ ] |
      | Paul | paul@example.com | Test with \\backslash                                    | Your message contains characters that are not allowed. Please avoid using < > { } ` \\ \| ^ [ ] |
      | Paul | paul@example.com | Cost is £50 = 100% of $50 & more @info_here             | No error expected                                                                               |

  Scenario: Contact Message with valid details gets sent
    When the user enters name "Paul" and email "paul@test.com" and subject "Subject" and message "Message"
    And the user clicks the Send Message button
    Then the user is redirected to "https://formspree.io/thanks?language=en"

  Scenario: Contact Email is correct
    Then the email address is "paul.yardley@yahoo.co.uk"

  @contact-links
  Scenario: LinkedIn link is correct
    Then the LinkedIn link points to "https://www.linkedin.com/in/paul-yardley-16731717/"

  @contact-links
  Scenario: GitHub link is correct
    Then the GitHub link points to "https://github.com/pyardley"
