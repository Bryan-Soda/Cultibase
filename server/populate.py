import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
import json

app = Flask(__name__)
basedir = os.path.abspath(os.path.dirname(__file__))

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'Cultibase.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False 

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
    ranch_id = db.Column(db.Integer, db.ForeignKey('ranches.id'), nullable=False)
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

def load_json():
    with open(os.path.join(basedir, 'seed.json')) as fh:
        data = json.load(fh)

    # (json key, Model)  — order is FK-safe: parents before children
    PLAN = [
        ('users', Users), ('almonds', Almonds), ('products', Products),
        ('ranches', Ranches), ('workers', Workers), ('field_blocks', Field_blocks),
        ('inventory', Inventories), ('field_plantings', Field_plantings),
        ('crews', Crews), ('crew_members', Crew_members),
        ('chem_applications', Chem_applications),
    ]
    for key, Model in PLAN:
        db.session.bulk_insert_mappings(Model, data[key])   # one bulk insert per table
        print(f'{key:20} {len(data[key])} rows')
    db.session.commit()
    print('done.')

def calculate_ranch_total_acreage():
    """Sum field_blocks acreage per ranch and update each ranch's total_acreage."""
    totals_by_ranch = dict(
        db.session.query(
            Field_blocks.ranch_id,
            db.func.sum(Field_blocks.acreage),
        )
        .group_by(Field_blocks.ranch_id)
        .all()
    )

    totals = {}
    for ranch in Ranches.query.all():
        total = round(float(totals_by_ranch.get(ranch.id) or 0), 2)
        ranch.total_acreage = total
        totals[ranch.id] = total

    db.session.commit()
    return totals

if __name__ == '__main__':
    with app.app_context():
        db.drop_all()
        db.create_all()
        load_json()
        totals = calculate_ranch_total_acreage()
        for ranch_id, total in sorted(totals.items()):
            print(f'ranch {ranch_id:<14} total_acreage={total}')