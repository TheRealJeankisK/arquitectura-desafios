"use strict";

/**
 * Hello handler function.
 * Extracts the "msj" query parameter and returns a greeting.
 *
 * @param {object} event - API Gateway Lambda event
 * @param {object} context - Lambda context
 * @returns {object} HTTP response with statusCode, headers, and body
 */
module.exports.hello = async (event, context) => {
  // Common CORS headers for all responses
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  // Extract the "msj" parameter from the query string
  const queryParams = event.queryStringParameters || {};
  const msj = queryParams.msj;

  // Validate that the "msj" parameter is present
  if (!msj) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: "Missing required query parameter: msj",
      }),
    };
  }

  // Build and return the success response
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      message: `Hola ${msj} desde serverless`,
    }),
  };
};
