from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId

app = Flask(__name__)
CORS(app)

# Replace with your MongoDB connection string if not running locally
client = MongoClient('mongodb://localhost:27017/')
db = client['college_db']
students_collection = db['students']

# Formatting helper
def format_student(student):
    return {
        'id': str(student['_id']),
        'name': student['name'],
        'roll_number': student['roll_number'],
        'department': student['department'],
        'email': student['email']
    }

@app.route('/api/students', methods=['GET'])
def get_students():
    students = list(students_collection.find())
    return jsonify([format_student(student) for student in students])

@app.route('/api/students', methods=['POST'])
def add_student():
    data = request.json
    if not all(key in data for key in ('name', 'roll_number', 'department', 'email')):
        return jsonify({'error': 'Missing data'}), 400
    
    # Check if roll number already exists
    if students_collection.find_one({'roll_number': data['roll_number']}):
        return jsonify({'error': 'Roll number already exists'}), 400

    new_student = {
        'name': data['name'],
        'roll_number': data['roll_number'],
        'department': data['department'],
        'email': data['email']
    }
    result = students_collection.insert_one(new_student)
    
    new_student['_id'] = result.inserted_id
    return jsonify(format_student(new_student)), 201

@app.route('/api/students/<student_id>', methods=['PUT'])
def update_student(student_id):
    data = request.json
    try:
        result = students_collection.update_one(
            {'_id': ObjectId(student_id)},
            {'$set': {
                'name': data.get('name'),
                'roll_number': data.get('roll_number'),
                'department': data.get('department'),
                'email': data.get('email')
            }}
        )
        if result.matched_count:
            updated_student = students_collection.find_one({'_id': ObjectId(student_id)})
            return jsonify(format_student(updated_student))
        return jsonify({'error': 'Student not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    try:
        result = students_collection.delete_one({'_id': ObjectId(student_id)})
        if result.deleted_count:
            return jsonify({'message': 'Student deleted successfully'})
        return jsonify({'error': 'Student not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
