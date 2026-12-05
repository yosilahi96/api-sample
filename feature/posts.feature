Feature: Posts API

  Scenario: Get the first post
    Given the API base url is configured
    When I send a "GET" request to "/posts"
    Then the response status should be 200
    And the response body should contain "0.title" with value "Introduction to Artificial Intelligence"
    And the response body should contain "0.body" with value "Learn the basics of Artificial Intelligence and its applications in various industries."
