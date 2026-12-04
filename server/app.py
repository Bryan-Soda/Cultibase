from flask import Flask, jsonify, request, render_template
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from flask_admin import Admin
from flask_admin.contrib.sqla import ModelView
import os
from flask_cors import CORS
# import bcrypt #used for hashing passwords

from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
cors = CORS(app, origins=[os.getenv("FRONTEND_URL", 'http://localhost:5173')])

basedir = os.path.abspath(os.path.dirname(__file__))

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'Cultibase.db')
app.config['SQLALCHEMY_TRACK_MODIFCATIONS'] = False

db = SQLAlchemy(app)

class Users(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(32))
    email = db.Column(db.String(32), nullable=False, unique=True)
    role = db.Column(db.String(32), nullable=False)
    password = db.Column(db.String)
    
class Ranches(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    owner_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete="RESTRICT"), nullable=False)
    ranch_name = db.Column(db.String(32), nullable=False) 
    location = db.Column(db.String(32), nullable=False)
    total_acreage = db.Column(db.Float)

class Field_blocks(db.Model): 
    id = db.Column(db.Integer, primary_key=True)
    acreage = db.Column(db.Numeric(10,2), nullable=False)
    ranch_id = db.Column(db.Integer, db.ForeignKey('ranches.id'), nullable=False)
    managers_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
class Field_plantings(db.Model): 
    id = db.Column(db.Integer, primary_key=True)
    almond_id = db.Column(db.Integer, db.ForeignKey('almonds.id'), nullable=False)
    field_id = db.Column(db.Integer, db.ForeignKey('field_blocks.id'), nullable=False)
    planting_year = db.Column(db.String, nullable=False)
    row_percentage = db.Column(db.Integer())

class Inventories(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    ranch_id = db.Column(db.Integer, db.ForeignKey('ranches.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    current_stock = db.Column(db.Numeric(10,2))
    threshold = db.Column(db.Float)

class Almonds(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    variety_name = db.Column(db.String, nullable=False, unique=True) 
    est_yield_lbs_per_acre = db.Column(db.Numeric(10,2), nullable=False)
    est_profit_per_lb = db.Column(db.Numeric(10,2), nullable=False)

class Products(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    product_name = db.Column(db.String, unique=True)
    unit_of_measure = db.Column(db.String, nullable=False)
    unit_cost = db.Column(db.Numeric(10,2), nullable=False)
    category = db.Column(db.String, nullable=False)

class Workers(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String, nullable=False)
    hourly_rate = db.Column(db.Float, nullable=False)
    able_to_spray = db.Column(db.Boolean, default=False)
        
class Crews(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='RESTRICT'), nullable=False)
    field_id = db.Column(db.Integer, db.ForeignKey('field_blocks.id', ondelete='RESTRICT'), nullable=False)
    work_date = db.Column(db.String)
    
class Crew_members(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    worker_id = db.Column(db.Integer, db.ForeignKey('workers.id', ondelete='RESTRICT'), nullable=False)
    crew_id = db.Column(db.Integer, db.ForeignKey('crews.id', ondelete='RESTRICT'), nullable=False)
    hours_worked = db.Column(db.Float)
    hours_approved_status = db.Column(db.String, default='Pending')
    
class Chem_applications(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    inventory_id = db.Column(db.Integer, db.ForeignKey('inventories.id'), nullable=False)
    crew_member_id = db.Column(db.Integer, db.ForeignKey('crew_members.id'), nullable=False)
    spray_start = db.Column(db.String, nullable=False)
    spray_end = db.Column(db.String, nullable=False)
    reentry_interval = db.Column(db.Integer, nullable=False, default=0)
    amount_applied = db.Column(db.Float)

@app.route('/')
def index():
    return "Hello Cultibase world!"

@app.route('/auth', methods=['POST'])
def authenticate():
    data = request.get_json()
    print("Raw data:", data)

    email_input = data["email"]
    password_input = data["password"]

    user = Users.query.filter_by(email=email_input).first()
    
    if user is None:
        print('DNE')
        return {'error': 'user email not found'}
    else:
        print('User exists')

    if password_input != user.password:
        print('Password Does Not match.')
    return {'role': user.role, 'id': user.id , 'full_name': user.full_name}, 200

@app.route('/ranch/<int:user_id>', methods=['GET'])
def get_ranch(user_id):
    stmt = (
        select(Ranches)
        .join(Users, Users.id == Ranches.owner_id)
        .where(Users.id == user_id)
    )

    user = db.session.get(Users, user_id)

    if user is None:
        return {'error': 'User not found'}, 404

    role = user.role

    if role != "Owner":
        return {'error': 'Unauthorized access'}, 400

    try:
        ranch = db.session.scalar(stmt)
    except SQLAlchemyError as e:
        db.session.rollback()
        return {'error': 'Query failed'}, 500

    if ranch is None:
        print('ranch DNE')
        return {'error': 'ranch not found for user'}, 404
    return jsonify({
        'ranch_id': ranch.id, 
        'ranch_name': ranch.ranch_name, 
        'location': ranch.location , 
        'total_acreage': ranch.total_acreage}), 200

@app.route('/planted-info/<int:field_id>', method=['GET'])
def get_planted_info(field_id):
    
    field = db.session.get(Field_blocks, field_id)
    
    if field is None:
        return {'error': 'field not found'}, 404
    
    stmt = (select(Field_plantings, Almonds)
            .join(Almonds, Almonds.id == Field_plantings.almond_id)
            .where(Field_plantings.field_id == field_id))
    
    rows = db.session.execute(stmt)
    
    result = []
    
    for planting, almond in rows:
        result.append({
            'id': planting.id,
            'row_percentage': planting.row_percentage,
            'planting_year': planting.planting_year,  
            'almond_name': almond.variety_name,
            'est_yield_per': almond.est_yield_lbs_per_acre,
            'est_profit_per': almond.est_profit_per_lb,
        })
    
    return jsonify(result), 200

def main():
    with app.app_context():
        db.create_all()
if __name__ == "__main__":
    app.run(debug=True)
    