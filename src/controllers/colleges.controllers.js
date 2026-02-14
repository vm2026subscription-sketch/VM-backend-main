import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const collegeData = require('../config/colleges_dataset.json');

// GET / - Returns all colleges with limited fields
export const getAllColleges = (req, res) => {
    try {
        const colleges = collegeData.colleges.map(college => ({
            id: college.id,
            collegeName: college.collegeName,
            shortName: college.shortName,
            logo: college.logo,
            city: college.location?.city,
            type: college.type,
            nirfRanking: college.nirfRanking?.overall
        }));

        res.status(200).json({
            success: true,
            count: colleges.length,
            data: colleges
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching colleges',
            error: error.message
        });
    }
};

// GET /:id - Returns full details of a specific college
export const getCollegeById = (req, res) => {
    try {
        const { id } = req.params;
        const college = collegeData.colleges.find(c => c.id === id);

        if (!college) {
            return res.status(404).json({
                success: false,
                message: `College with id ${id} not found`
            });
        }

        res.status(200).json({
            success: true,
            data: college
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching college details',
            error: error.message
        });
    }
};

// Helper function to format college response
const formatCollegeList = (colleges) => {
    return colleges.map(college => ({
        id: college.id,
        collegeName: college.collegeName,
        shortName: college.shortName,
        logo: college.logo,
        city: college.location?.city,
        type: college.type,
        nirfRanking: college.nirfRanking?.overall
    }));
};

// GET /filter/city/:city - Filter colleges by city
export const filterByCity = (req, res) => {
    try {
        const { city } = req.params;
        const filtered = collegeData.colleges.filter(
            c => c.location?.city?.toLowerCase() === city.toLowerCase()
        );

        res.status(200).json({
            success: true,
            count: filtered.length,
            data: formatCollegeList(filtered)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error filtering colleges by city',
            error: error.message
        });
    }
};

// GET /filter/state/:state - Filter colleges by state
export const filterByState = (req, res) => {
    try {
        const { state } = req.params;
        const filtered = collegeData.colleges.filter(
            c => c.location?.state?.toLowerCase() === state.toLowerCase()
        );

        res.status(200).json({
            success: true,
            count: filtered.length,
            data: formatCollegeList(filtered)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error filtering colleges by state',
            error: error.message
        });
    }
};

// GET /filter/type/:type - Filter colleges by type (Government/Private)
export const filterByType = (req, res) => {
    try {
        const { type } = req.params;
        const filtered = collegeData.colleges.filter(
            c => c.type?.toLowerCase() === type.toLowerCase()
        );

        res.status(200).json({
            success: true,
            count: filtered.length,
            data: formatCollegeList(filtered)
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error filtering colleges by type',
            error: error.message
        });
    }
};
