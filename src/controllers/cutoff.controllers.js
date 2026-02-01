import { sql } from '../config/sql.js';

// Add a single cutoff record
export const addCutoff = async (req, res, next) => {
  try {
    const { college_name, choice_code, course_name, quota, category, rank, percentage } = req.body;

    // Validate required fields
    if (!college_name || !choice_code || !course_name || !quota || !category || !rank || !percentage) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const result = await sql`
      INSERT INTO cutoffs (college_name, choice_code, course_name, quota, category, rank, percentage)
      VALUES (${college_name}, ${choice_code}, ${course_name}, ${quota}, ${category}, ${rank}, ${percentage})
      RETURNING *
    `;

    res.status(201).json({
      success: true,
      message: 'Cutoff record added successfully',
      data: result[0]
    });
  } catch (error) {
    next(error);
  }
};

// Add multiple cutoff records
export const addBulkCutoffs = async (req, res, next) => {
  try {
    const { cutoffs } = req.body;

    if (!Array.isArray(cutoffs) || cutoffs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cutoffs array is required and must not be empty'
      });
    }

    // Validate each record
    for (const cutoff of cutoffs) {
      if (!cutoff.college_name || !cutoff.choice_code || !cutoff.course_name || 
          !cutoff.quota || !cutoff.category || !cutoff.rank || !cutoff.percentage) {
        return res.status(400).json({
          success: false,
          message: 'All fields are required for each cutoff record'
        });
      }
    }

    // Insert all records one by one
    const results = [];
    for (const cutoff of cutoffs) {
      const result = await sql`
        INSERT INTO cutoffs (college_name, choice_code, course_name, quota, category, rank, percentage)
        VALUES (${cutoff.college_name}, ${cutoff.choice_code}, ${cutoff.course_name}, ${cutoff.quota}, ${cutoff.category}, ${cutoff.rank}, ${cutoff.percentage})
        RETURNING *
      `;
      results.push(result[0]);
    }

    res.status(201).json({
      success: true,
      message: `${results.length} cutoff records added successfully`,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// Get all cutoff records
export const getAllCutoffs = async (req, res, next) => {
  try {
    const result = await sql`
      SELECT * FROM cutoffs
      ORDER BY college_name, course_name, category
    `;

    res.status(200).json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Get cutoffs by college name
export const getCutoffsByCollege = async (req, res, next) => {
  try {
    const { college_name } = req.params;

    const result = await sql`
      SELECT * FROM cutoffs
      WHERE college_name ILIKE ${`%${college_name}%`}
      ORDER BY course_name, category
    `;

    res.status(200).json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Get cutoffs by course name
export const getCutoffsByCourse = async (req, res, next) => {
  try {
    const { course_name } = req.params;

    const result = await sql`
      SELECT * FROM cutoffs
      WHERE course_name ILIKE ${`%${course_name}%`}
      ORDER BY college_name, category
    `;

    res.status(200).json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Get cutoffs by category
export const getCutoffsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;

    const result = await sql`
      SELECT * FROM cutoffs
      WHERE category = ${category.toUpperCase()}
      ORDER BY college_name, course_name
    `;

    res.status(200).json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    next(error);
  }
};
