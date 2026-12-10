from flask import Flask, jsonify, request, render_template
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import select, func, text, table, column, except_
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from flask_admin import Admin
from flask_admin.contrib.sqla import ModelView
import os
import math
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


def ensure_views():
    """Create or refresh Checkpoint 2 SQLite views used by the API."""
    db.session.execute(text("DROP VIEW IF EXISTS all_workers"))
    all_workers_stmt = text("""
        CREATE VIEW all_workers AS
        SELECT r.id AS ranch_id, u.id AS id, u.full_name, u.role
        FROM users u
        JOIN ranches r ON u.id = r.owner_id

        UNION

        SELECT fb.ranch_id, u.id AS id, u.full_name, u.role
        FROM users u
        JOIN field_blocks fb ON u.id = fb.managers_id

        UNION

        SELECT fb.ranch_id, u.id AS id, u.full_name, u.role
        FROM users u
        JOIN crews c ON u.id = c.supervisor_id
        JOIN field_blocks fb ON c.field_id = fb.id

        UNION

        SELECT fb.ranch_id, w.id AS id, w.full_name, 'Worker' AS role
        FROM workers w
        JOIN crew_members cm ON w.id = cm.worker_id
        JOIN crews c ON c.id = cm.crew_id
        JOIN field_blocks fb ON c.field_id = fb.id
    """)
    db.session.execute(all_workers_stmt)

    db.session.execute(text("DROP VIEW IF EXISTS crew_size"))
    crew_size_stmt = text("""
        CREATE VIEW crew_size AS
        SELECT cr.field_id, cr.id AS crew_id, COUNT(cm.worker_id) AS worker_count
        FROM crews cr
        JOIN crew_members cm ON cr.id = cm.crew_id
        GROUP BY cr.field_id, cr.id
    """)
    db.session.execute(crew_size_stmt)
    db.session.commit()


with app.app_context():
    ensure_views()

all_workers_view = table(
    'all_workers',
    column('ranch_id'),
    column('id'),
    column('full_name'),
    column('role'),
)

crew_size_view = table(
    'crew_size',
    column('field_id'),
    column('crew_id'),
    column('worker_count'),
)

@app.route('/')
def index():
    return "Hello Cultibase world!"

@app.route('/auth', methods=['POST'])
def authenticate():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400
    print("Raw data:", data)

    email_input = data.get("email")
    password_input = data.get("password")
    if not email_input or not password_input:
        return {'error': 'email and password are required'}, 400

    user = Users.query.filter_by(email=email_input).first()
    
    if user is None:
        print('DNE')
        return {'error': 'user email not found'}, 404
    else:
        print('User exists')

    if password_input != user.password:
        print('Password Does Not match.')
        return {'error': 'Invalid password'}, 401
    return {'role': user.role, 'id': user.id , 'full_name': user.full_name}, 200

@app.route('/ranch/<int:user_id>', methods=['GET'])
def get_ranch(user_id):
    stmt = (select(Ranches)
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

@app.route('/planted-info/<int:field_id>', methods=['GET'])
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

@app.route('/ranch-summary/<int:ranch_id>', methods=['GET'])
def get_ranch_summary(ranch_id):

    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    
    field_stmt = (select(Field_blocks.id, Field_blocks.acreage, Field_blocks.managers_id, Users.full_name.label('manager'), func.count(Crews.id).label('crew_count'),)
                .join(Users, Users.id == Field_blocks.managers_id)
                .outerjoin(Crews, Crews.field_id == Field_blocks.id)
                .where(Field_blocks.ranch_id == ranch_id)
                .group_by(Field_blocks.id, Field_blocks.acreage, Field_blocks.managers_id, Users.full_name)
                .order_by(Field_blocks.id))
    rows = db.session.execute(field_stmt)
    fields = []

    for row in rows:
        fields.append({
            'id': row.id,
            'acreage': float(row.acreage),
            'manager_id': row.managers_id,
            'manager': row.manager,
            'crewCount': row.crew_count, 
        })
    acreage = 0.0
    for f in fields:
        acreage += f["acreage"]
    computed_acreage = round(acreage, 2)
    total_acreage = 0.0
    if ranch.total_acreage is not None:
        total_acreage = ranch.total_acreage
    else:
        total_acreage = computed_acreage

    inventory_stmt = (select(func.count(Inventories.id)).where(Inventories.ranch_id == ranch_id))
    inventory_count = db.session.scalar(inventory_stmt)

    worker_stmt = (select(func.count(Workers.id)).where(Workers.ranch_id == ranch_id))
    worker_count = db.session.scalar(worker_stmt)

    crew_stmt = (select(func.count(Crews.id))
                .join(Field_blocks, Field_blocks.id == Crews.field_id)
                .where(Field_blocks.ranch_id == ranch_id))
    crew_count = db.session.scalar(crew_stmt)

    avg_crew_stmt = (select(func.avg(crew_size_view.c.worker_count))
                    .join(Field_blocks, Field_blocks.id == crew_size_view.c.field_id)
                    .where(Field_blocks.ranch_id == ranch_id)
    )   
    avg_crew_size = db.session.scalar(avg_crew_stmt)

    almond_stmt = (select(func.count(Almonds.id)))
    almond_count = db.session.scalar(almond_stmt)

    return jsonify({
            'ranch_id': ranch.id,
            'ranch_name': ranch.ranch_name,
            'location': ranch.location,
            'total_acreage': total_acreage,
            'field_block_count': len(fields),
            'inventory_count': inventory_count,
            'worker_count': worker_count,
            'crew_count': crew_count,
            'avg_crew_size': round(float(avg_crew_size), 2) if avg_crew_size is not None else 0.0,
            'almond_variety_count': almond_count,
            'field_blocks': fields,
        }), 200

@app.route('/staff/<int:ranch_id>', methods=['GET'])
def get_ranch_staff(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    stmt = (select(all_workers_view.c.id, all_workers_view.c.full_name, all_workers_view.c.role)
            .where(all_workers_view.c.ranch_id == ranch_id)
    )
    rows = db.session.execute(stmt)
    staff = [
        {
            'id': row.id,
            'full_name': row.full_name,
            'role': row.role,
        }
        for row in rows
    ]
    return jsonify(staff), 200

@app.route('/crews/<int:ranch_id>', methods=['GET'])
def get_crews(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    stmt = (select(Crews, Users)
            .join(Field_blocks, Field_blocks.id == Crews.field_id)
            .join(Users, Users.id == Crews.supervisor_id)
            .where(Field_blocks.ranch_id == ranch_id)
            .order_by(Crews.work_date.desc(), Crews.id.desc()))
    crew_rows = db.session.execute(stmt).all()
    crew_ids = []
    members_by_crew = {}
    for crew, supervisor in crew_rows:
        crew_ids.append(crew.id)
        members_by_crew[crew.id] = []
    if crew_ids:
        member_stmt = (select(Crew_members, Workers)
                       .join(Workers, Workers.id == Crew_members.worker_id)
                       .where(Crew_members.crew_id.in_(crew_ids))
                       .order_by(Crew_members.id))
        member_rows = db.session.execute(member_stmt)
        for cm, worker in member_rows:
            members_by_crew[cm.crew_id].append({
                'crew_member_id': cm.id,
                'worker_id': worker.id,
                'full_name': worker.full_name,
                'hourly_rate': worker.hourly_rate,
                'able_to_spray': worker.able_to_spray,
                'hours_worked': cm.hours_worked,
                'hours_approved_status': cm.hours_approved_status
            })
    result = []
    for crew, supervisor in crew_rows:
        data = members_by_crew.get(crew.id, [])
        members_names = []
        for m in data:
            members_names.append(m['full_name'])
        result.append({
            'id': crew.id,
            'supervisor_id': supervisor.id,
            'supervisor': supervisor.full_name,
            'field_id': crew.field_id,
            'work_date': crew.work_date,
            'members': members_names,
            'member_details': data
        })
    return jsonify(result), 200

@app.route('/inventory/<int:ranch_id>', methods=['GET'])
def get_inventory(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    stmt = ( select(Inventories, Products)
            .join(Products, Products.id == Inventories.product_id)
            .where(Inventories.ranch_id == ranch_id)
            .order_by(Inventories.id))
    rows = db.session.execute(stmt)

    result = []

    for inv, product in rows:
        if inv.current_stock is not None:
            curr_stock = float(inv.current_stock)
        else:
            curr_stock = 0.0
        if inv.threshold is not None:
            threshold = float(inv.threshold)
        else:
            threshold = 0.0

        if curr_stock < threshold:
            stock_status = 'Critically Low Stock'
        elif curr_stock < threshold * 1.1:
            stock_status = 'Low Stock'
        else:
            stock_status = 'Well-stocked'

        result.append({
            'id': inv.id,
            'product_id': product.id,
            'product_name': product.product_name,
            'category': product.category,
            'current_stock': curr_stock,
            'threshold': threshold,
            'unit': product.unit_of_measure,
            'unit_cost': float(product.unit_cost),
            'stock_status': stock_status,
        })
    return jsonify(result), 200

@app.route('/products', methods=['GET'])
def get_products():
    stmt = select(Products).order_by(Products.id)
    products = db.session.scalars(stmt)

    result = []

    for product in products:
        result.append({
            'id': product.id,
            'product_name': product.product_name,
            'unit_of_measure': product.unit_of_measure,
            'unit_cost': float(product.unit_cost),
            'category': product.category,
        })     
    
    return jsonify(result), 200

@app.route('/almonds', methods=['GET'])
def get_almonds():
    stmt = select(Almonds).order_by(Almonds.id)
    almonds = db.session.scalars(stmt)
    result = []
    for almond in almonds:
        result.append({
            'id': almond.id,
            'variety_name': almond.variety_name,
            'est_yield_lbs_per_acre': float(almond.est_yield_lbs_per_acre),
            'est_profit_per_lb': float(almond.est_profit_per_lb),
        })
    return jsonify(result), 200

@app.route('/workers/<int:ranch_id>', methods=['GET'])
def get_workers(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404
    
    stmt = (select(Workers)
            .where(Workers.ranch_id == ranch_id)
            .order_by(Workers.id)
    )

    workers = db.session.scalars(stmt)
    result = []
    for worker in workers:
        result.append({
            'id': worker.id,
            'full_name': worker.full_name,
            'hourly_rate': worker.hourly_rate,
            'able_to_spray': worker.able_to_spray,
        })
    return jsonify(result), 200

@app.route('/profit-ranking/<int:ranch_id>', methods=['GET'])
def get_profit_ranking(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    profit_expr = func.sum(Almonds.est_yield_lbs_per_acre * Almonds.est_profit_per_lb * Field_blocks.acreage * (Field_plantings.row_percentage / 100.0))

    stmt = (select(Field_blocks.id.label('field_block_id'), profit_expr.label('projected_profit'), func.dense_rank().over(order_by=profit_expr.desc()).label('profit_rank'),)
            .join(Field_plantings, Field_plantings.field_id == Field_blocks.id)
            .join(Almonds, Almonds.id == Field_plantings.almond_id)
            .where(Field_blocks.ranch_id == ranch_id)
            .group_by(Field_blocks.id)
            .order_by(profit_expr.desc())
    )
    rows = db.session.execute(stmt)
    result = []
    for r in rows:
        result.append({
            'field_block_id': r.field_block_id,
            'projected_profit': round(float(r.projected_profit), 2),
            'profit_rank': r.profit_rank,
        })
    return jsonify(result)

@app.route('/application-costs/<int:ranch_id>', methods=['GET'])
def get_application_costs(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    cost_expr = func.sum(Products.unit_cost * Chem_applications.amount_applied)
    stmt = (select(Products.category, cost_expr.label('application_cost'))
            .join(Inventories, Inventories.product_id == Products.id)
            .join(Chem_applications, Chem_applications.inventory_id == Inventories.id)
            .where(Inventories.ranch_id == ranch_id)
            .group_by(Products.category)
            .order_by(cost_expr.desc()))
    
    rows = db.session.execute(stmt)
    result = []

    for r in rows:
        result.append({
            'category': r.category,
            'application_cost': round(float(r.application_cost), 2)
        })
    return jsonify(result), 200

@app.route('/applications/<int:ranch_id>', methods=['GET'])
def get_applications(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    stmt = ( select(Chem_applications, Products, Workers, Crews)
            .join(Inventories, Inventories.id == Chem_applications.inventory_id)
            .join(Products, Products.id == Inventories.product_id)
            .join(Crew_members, Crew_members.id == Chem_applications.crew_member_id)
            .join(Workers, Workers.id == Crew_members.worker_id)
            .join(Crews, Crews.id == Crew_members.crew_id)
            .where(Inventories.ranch_id == ranch_id)
            .order_by(Crews.work_date.desc(), Chem_applications.id.desc()))
    rows = db.session.execute(stmt)

    result = []

    for chem_app, product, worker, crew in rows:
        result.append({
            'id': chem_app.id,
            'product': product.product_name,
            'category': product.category,
            'unit': product.unit_of_measure,
            'applicant': worker.full_name,
            'field_id': crew.field_id,
            'amount': chem_app.amount_applied,
            'date': crew.work_date,
            'spray_start': chem_app.spray_start,
            'spray_end': chem_app.spray_end,
            'reentry_interval': chem_app.reentry_interval,
            'reentry_hrs': round(chem_app.reentry_interval / 3600, 2),
        })
    return jsonify(result), 200


@app.route('/active-fields/<int:ranch_id>', methods=['GET'])
def get_active_fields(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    crew_exists = select(1).where(Crews.field_id == Field_blocks.id).exists()
    stmt = (select(Field_blocks, Users.full_name.label('manager'))
            .join(Users, Users.id == Field_blocks.managers_id)
            .where(Field_blocks.ranch_id == ranch_id, crew_exists)
            .order_by(Field_blocks.id)
    )
    rows = db.session.execute(stmt)
    result = []
    for field, manager_name in rows:
        result.append({
            'field_block_id': field.id,
            'ranch_id': field.ranch_id,
            'acreage': float(field.acreage),
            'manager_id': field.managers_id,
            'manager': manager_name,
        })
    return jsonify(result), 200


@app.route('/unplanted-almonds/<int:ranch_id>', methods=['GET'])
def get_unplanted_almonds(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    all_almonds = select(Almonds.id, Almonds.variety_name, Almonds.est_yield_lbs_per_acre, Almonds.est_profit_per_lb,)
    planted_almonds = ( select(Almonds.id, Almonds.variety_name, Almonds.est_yield_lbs_per_acre, Almonds.est_profit_per_lb,)
                        .join(Field_plantings, Field_plantings.almond_id == Almonds.id)
                        .join(Field_blocks, Field_blocks.id == Field_plantings.field_id)
                        .where(Field_blocks.ranch_id == ranch_id)
    )
    stmt = except_(all_almonds, planted_almonds).order_by(text('id'))
    rows = db.session.execute(stmt)
    result = []
    for r in rows:
        result.append({
            'id': r.id,
            'variety_name': r.variety_name,
            'est_yield_lbs_per_acre': float(r.est_yield_lbs_per_acre),
            'est_profit_per_lb': float(r.est_profit_per_lb),
        })
    return jsonify(result), 200


@app.route('/admin/stock-alerts/<int:user_id>', methods=['GET'])
def get_admin_low_stock_alerts(user_id):
    user = db.session.get(Users, user_id)
    if user is None:
        return {'error': 'User not found'}, 404
    if user.role != 'Admin':
        return {'error': 'Unauthorized access: Admin role required'}, 403

    stmt = (select(Users.id.label('owner_id'), Ranches.id.label('ranch_id'), Ranches.ranch_name, Users.full_name, Users.email, func.count(Inventories.id).label('low_stock_count'),)
            .join(Ranches, Ranches.owner_id == Users.id)
            .join(Inventories, Inventories.ranch_id == Ranches.id)
            .where(Inventories.current_stock < Inventories.threshold)
            .group_by(Users.id, Ranches.id, Ranches.ranch_name, Users.full_name, Users.email)
            .order_by(Users.id, Ranches.id)
    )

    try:
        rows = db.session.execute(stmt)
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Query failed'}, 500

    result = []
    for r in rows:
        result.append({
            'owner_id': r.owner_id,
            'ranch_id': r.ranch_id,
            'ranch_name': r.ranch_name,
            'full_name': r.full_name,
            'email': r.email,
            'low_stock_count': r.low_stock_count,
        })
        
    return jsonify(result), 200


@app.route('/admin/ranches/<int:user_id>', methods=['GET'])
def get_admin_ranches(user_id):
    user = db.session.get(Users, user_id)
    if user is None:
        return {'error': 'User not found'}, 404
    if user.role != 'Admin':
        return {'error': 'Unauthorized access: Admin role required'}, 403

    try:
        ranch_rows = db.session.execute(
            select(Ranches, Users)
            .join(Users, Users.id == Ranches.owner_id)
            .order_by(Ranches.id)
        ).all()

        field_counts = dict(
            db.session.execute(
                select(Field_blocks.ranch_id, func.count(Field_blocks.id))
                .group_by(Field_blocks.ranch_id)
            ).all()
        )
        worker_counts = dict(
            db.session.execute(
                select(Workers.ranch_id, func.count(Workers.id))
                .group_by(Workers.ranch_id)
            ).all()
        )
        low_stock_counts = dict(
            db.session.execute(
                select(Inventories.ranch_id, func.count(Inventories.id))
                .where(Inventories.current_stock < Inventories.threshold)
                .group_by(Inventories.ranch_id)
            ).all()
        )
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Query failed'}, 500

    result = []
    for ranch, owner in ranch_rows:
        result.append({
            'ranch_id': ranch.id,
            'ranch_name': ranch.ranch_name,
            'location': ranch.location,
            'total_acreage': ranch.total_acreage if ranch.total_acreage is not None else 0.0,
            'owner_id': owner.id,
            'owner_name': owner.full_name,
            'owner_email': owner.email,
            'field_block_count': field_counts.get(ranch.id, 0),
            'worker_count': worker_counts.get(ranch.id, 0),
            'low_stock_count': low_stock_counts.get(ranch.id, 0),
        })

    return jsonify(result), 200


@app.route('/admin/users/<int:user_id>', methods=['GET'])
def get_admin_users(user_id):
    user = db.session.get(Users, user_id)
    if user is None:
        return {'error': 'User not found'}, 404
    if user.role != 'Admin':
        return {'error': 'Unauthorized access: Admin role required'}, 403

    try:
        users = db.session.scalars(select(Users).order_by(Users.id)).all()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Query failed'}, 500

    return jsonify([
        {
            'id': u.id,
            'full_name': u.full_name,
            'email': u.email,
            'role': u.role,
        }
        for u in users
    ]), 200


# Users
@app.route('/users/<int:user_id>', methods=['POST'])
def create_user(user_id):
    owner = db.session.get(Users, user_id)
    if owner is None:
        return {'error': 'User not found'}, 404
    if owner.role != 'Owner':
        return {'error': 'Unauthorized access: Owner role required'}, 403

    data = request.get_json(silent=True)

    full_name = data.get('full_name')
    if not full_name.strip():
        return {'error': 'full_name must be a non-empty string'}, 400
    full_name = full_name.strip()

    email = data.get('email')
    if not email.strip():
        return {'error': 'email must be a non-empty string'}, 400
    email = email.strip()
    if '@' not in email or email.startswith('@') or email.endswith('@'):
        return {'error': 'email must be a valid email address'}, 400

    raw_role = data.get('role')
    if not raw_role.strip():
        return {'error': 'role is required'}, 400
    role_map = {'supervisor': 'Supervisor','manager': 'Manager',}
    role = role_map.get(raw_role.strip().lower())
    if role is None:
        return {'error': role_error_msg}, 400

    password = data.get('password')
    if not password.strip():
        return {'error': 'password must be a non-empty string'}, 400

    existing_user = db.session.scalar(select(Users).where(func.lower(Users.email) == email.lower()))
    if existing_user is not None:
        return {'error': 'A user with this email already exists'}, 409

    new_user = Users(
        full_name=full_name,
        email=email,
        role=role,
        password=password,
    )
    try:
        db.session.add(new_user)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to create user'}, 500

    return jsonify({
        'id': new_user.id,
        'full_name': new_user.full_name,
        'email': new_user.email,
        'role': new_user.role,
    }), 201


# Ranch workers
@app.route('/workers/<int:ranch_id>', methods=['POST'])
def add_worker(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    full_name = data.get('full_name')
    if not isinstance(full_name, str) or not full_name.strip():
        return {'error': 'full_name must be a non-empty string'}, 400
    full_name = full_name.strip()

    if 'hourly_rate' not in data or data['hourly_rate'] is None:
        return {'error': 'hourly_rate is required'}, 400
    raw_rate = data['hourly_rate']
    if isinstance(raw_rate, bool):
        return {'error': 'hourly_rate must be a valid number'}, 400
    try:
        hourly_rate = float(raw_rate)
    except (TypeError, ValueError):
        return {'error': 'hourly_rate must be a valid number'}, 400
    if not math.isfinite(hourly_rate) or hourly_rate < 0:
        return {'error': 'hourly_rate must be a non-negative number'}, 400

    able_to_spray = False
    if 'able_to_spray' in data and data['able_to_spray'] is not None:
        if not isinstance(data['able_to_spray'], bool):
            return {'error': 'able_to_spray must be a boolean'}, 400
        able_to_spray = data['able_to_spray']

    worker = Workers(ranch_id=ranch_id, full_name=full_name, hourly_rate=hourly_rate, able_to_spray=able_to_spray)
    try:
        db.session.add(worker)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to add worker'}, 500

    return jsonify({
        'id': worker.id,
        'ranch_id': worker.ranch_id,
        'full_name': worker.full_name,
        'hourly_rate': worker.hourly_rate,
        'able_to_spray': worker.able_to_spray,
    }), 201

@app.route('/workers/<int:worker_id>', methods=['PUT', 'PATCH'])
def update_worker(worker_id):
    worker = db.session.get(Workers, worker_id)
    if worker is None:
        return {'error': 'Worker not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    updated = False

    if 'full_name' in data:
        full_name = data['full_name']
        if not isinstance(full_name, str) or not full_name.strip():
            return {'error': 'full_name must be a non-empty string'}, 400
        worker.full_name = full_name.strip()
        updated = True

    if 'hourly_rate' in data:
        raw_rate = data['hourly_rate']
        if raw_rate is None or isinstance(raw_rate, bool):
            return {'error': 'hourly_rate must be a valid number'}, 400
        try:
            hourly_rate = float(raw_rate)
        except (TypeError, ValueError):
            return {'error': 'hourly_rate must be a valid number'}, 400
        if not math.isfinite(hourly_rate) or hourly_rate < 0:
            return {'error': 'hourly_rate must be a non-negative number'}, 400
        worker.hourly_rate = hourly_rate
        updated = True

    if 'able_to_spray' in data:
        if not isinstance(data['able_to_spray'], bool):
            return {'error': 'able_to_spray must be a boolean'}, 400
        worker.able_to_spray = data['able_to_spray']
        updated = True

    if not updated:
        return {'error': 'No valid fields provided to update'}, 400

    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to update worker'}, 500

    return jsonify({
        'id': worker.id,
        'ranch_id': worker.ranch_id,
        'full_name': worker.full_name,
        'hourly_rate': worker.hourly_rate,
        'able_to_spray': worker.able_to_spray,
    }), 200

@app.route('/workers/<int:worker_id>', methods=['DELETE'])
def delete_worker(worker_id):
    worker = db.session.get(Workers, worker_id)
    if worker is None:
        return {'error': 'Worker not found'}, 404

    try:
        crew_members = db.session.scalars(select(Crew_members).where(Crew_members.worker_id == worker_id)).all()
        for cm in crew_members:
            apps = db.session.scalars(select(Chem_applications).where(Chem_applications.crew_member_id == cm.id)).all()
            for app_row in apps:
                db.session.delete(app_row)
            db.session.delete(cm)

        db.session.delete(worker)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to delete worker'}, 500

    return jsonify({'message': 'Worker deleted', 'id': worker_id}), 200

# Fields
@app.route('/fields/<int:ranch_id>', methods=['POST'])
def add_field(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    if 'acreage' not in data or data['acreage'] is None:
        return {'error': 'acreage is required'}, 400
    raw_acreage = data['acreage']
    if isinstance(raw_acreage, bool):
        return {'error': 'acreage must be a valid number'}, 400
    try:
        acreage = round(float(raw_acreage), 2)
    except (TypeError, ValueError):
        return {'error': 'acreage must be a valid number'}, 400
    if not math.isfinite(acreage) or acreage <= 0:
        return {'error': 'acreage must be greater than 0'}, 400

    if 'managers_id' in data:
        raw_manager_id = data['managers_id']
    elif 'manager_id' in data:
        raw_manager_id = data['manager_id']
    else:
        return {'error': 'manager_id is required'}, 400

    if raw_manager_id is None or isinstance(raw_manager_id, bool):
        return {'error': 'manager_id must be an integer'}, 400
    if isinstance(raw_manager_id, float) and not raw_manager_id.is_integer():
        return {'error': 'manager_id must be an integer'}, 400
    try:
        manager_id = int(raw_manager_id)
    except (TypeError, ValueError):
        return {'error': 'manager_id must be an integer'}, 400

    manager = db.session.get(Users, manager_id)
    if manager is None:
        return {'error': 'Manager not found'}, 404
    if manager.role != 'Manager':
        return {'error': 'Assigned user must have the Manager role'}, 400

    field = Field_blocks(acreage=acreage, ranch_id=ranch_id, managers_id=manager_id,)
    try:
        db.session.add(field)
        db.session.flush()

        all_fields = db.session.scalars(select(Field_blocks).where(Field_blocks.ranch_id == ranch_id)).all()
        total_acreage = 0.0
        for f in all_fields:
            total_acreage += float(f.acreage)
        ranch.total_acreage = round(total_acreage, 2)

        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to add field'}, 500

    return jsonify({
        'id': field.id,
        'ranch_id': field.ranch_id,
        'acreage': float(field.acreage),
        'manager_id': field.managers_id,
        'manager': manager.full_name,
    }), 201


@app.route('/fields/<int:field_id>', methods=['PUT', 'PATCH'])
def update_field(field_id):
    field = db.session.get(Field_blocks, field_id)
    if field is None:
        return {'error': 'Field not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    updated = False

    if 'acreage' in data:
        raw_acreage = data['acreage']
        if raw_acreage is None or isinstance(raw_acreage, bool):
            return {'error': 'acreage must be a valid number'}, 400
        try:
            acreage = round(float(raw_acreage), 2)
        except (TypeError, ValueError):
            return {'error': 'acreage must be a valid number'}, 400
        if not math.isfinite(acreage) or acreage <= 0:
            return {'error': 'acreage must be greater than 0'}, 400
        field.acreage = acreage
        updated = True

    if 'managers_id' in data or 'manager_id' in data:
        raw_manager_id = data['managers_id'] if 'managers_id' in data else data['manager_id']
        if raw_manager_id is None or isinstance(raw_manager_id, bool):
            return {'error': 'manager_id must be an integer'}, 400
        if isinstance(raw_manager_id, float) and not raw_manager_id.is_integer():
            return {'error': 'manager_id must be an integer'}, 400
        try:
            manager_id = int(raw_manager_id)
        except (TypeError, ValueError):
            return {'error': 'manager_id must be an integer'}, 400

        manager = db.session.get(Users, manager_id)
        if manager is None:
            return {'error': 'Manager not found'}, 404
        if manager.role != 'Manager':
            return {'error': 'Assigned user must have the Manager role'}, 400
        field.managers_id = manager_id
        updated = True

    if not updated:
        return {'error': 'No valid fields provided to update'}, 400

    try:
        db.session.flush()
        ranch = db.session.get(Ranches, field.ranch_id)
        if ranch is not None:
            all_fields = db.session.scalars(select(Field_blocks).where(Field_blocks.ranch_id == field.ranch_id)).all()
            total_acreage = 0.0
            for f in all_fields:
                total_acreage += float(f.acreage)
            ranch.total_acreage = round(total_acreage, 2)

        manager = db.session.get(Users, field.managers_id)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to update field'}, 500

    return jsonify({
        'id': field.id,
        'ranch_id': field.ranch_id,
        'acreage': float(field.acreage),
        'manager_id': field.managers_id,
        'manager': manager.full_name if manager is not None else None,
    }), 200


@app.route('/fields/<int:field_id>', methods=['DELETE'])
def delete_field(field_id):
    field = db.session.get(Field_blocks, field_id)
    if field is None:
        return {'error': 'Field not found'}, 404

    ranch_id = field.ranch_id
    try:
        plantings = db.session.scalars(select(Field_plantings).where(Field_plantings.field_id == field_id)).all()
        for planting in plantings:
            db.session.delete(planting)

        crews = db.session.scalars(select(Crews).where(Crews.field_id == field_id)).all()
        for crew in crews:
            crew_members = db.session.scalars(select(Crew_members).where(Crew_members.crew_id == crew.id)).all()
            for cm in crew_members:
                apps = db.session.scalars(select(Chem_applications).where(Chem_applications.crew_member_id == cm.id)).all()
                for app_row in apps:
                    db.session.delete(app_row)
                db.session.delete(cm)
            db.session.delete(crew)

        db.session.delete(field)
        db.session.flush()

        ranch = db.session.get(Ranches, ranch_id)
        if ranch is not None:
            remaining_fields = db.session.scalars(select(Field_blocks).where(Field_blocks.ranch_id == ranch_id)).all()
            total_acreage = 0.0
            for f in remaining_fields:
                total_acreage += float(f.acreage)
            ranch.total_acreage = round(total_acreage, 2)

        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to delete field'}, 500

    return jsonify({'message': 'Field deleted', 'id': field_id}), 200

# Field Plantings
@app.route('/field-plantings/<int:field_id>', methods=['POST'])
def add_field_planting(field_id):
    field = db.session.get(Field_blocks, field_id)
    if field is None:
        return {'error': 'Field not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    if 'almond_id' not in data or data['almond_id'] is None:
        return {'error': 'almond_id is required'}, 400
    raw_almond_id = data['almond_id']
    if isinstance(raw_almond_id, bool) or (isinstance(raw_almond_id, float) and not raw_almond_id.is_integer()):
        return {'error': 'almond_id must be an integer'}, 400
    try:
        almond_id = int(raw_almond_id)
    except (TypeError, ValueError):
        return {'error': 'almond_id must be an integer'}, 400

    almond = db.session.get(Almonds, almond_id)
    if almond is None:
        return {'error': 'Almond variety not found'}, 404

    if 'planting_year' not in data or data['planting_year'] is None:
        return {'error': 'planting_year is required'}, 400
    raw_year = data['planting_year']
    if isinstance(raw_year, bool) or not isinstance(raw_year, (str, int)):
        return {'error': 'planting_year must be a non-empty string or integer'}, 400
    planting_year = str(raw_year).strip()
    if not planting_year:
        return {'error': 'planting_year must be a non-empty string'}, 400

    if 'row_percentage' not in data or data['row_percentage'] is None:
        return {'error': 'row_percentage is required'}, 400
    raw_pct = data['row_percentage']
    if isinstance(raw_pct, bool) or (isinstance(raw_pct, float) and not raw_pct.is_integer()):
        return {'error': 'row_percentage must be an integer'}, 400
    try:
        row_percentage = int(raw_pct)
    except (TypeError, ValueError):
        return {'error': 'row_percentage must be an integer'}, 400
    if row_percentage < 1 or row_percentage > 100:
        return {'error': 'row_percentage must be between 1 and 100'}, 400

    existing = db.session.scalars(select(Field_plantings).where(Field_plantings.field_id == field_id)).all()
    total_pct = 0
    for p in existing:
        if p.row_percentage is not None:
            total_pct += p.row_percentage
    if total_pct + row_percentage > 100:
        return {'error': f'Total row_percentage for field cannot exceed 100 (currently {total_pct})'}, 400

    planting = Field_plantings(
        almond_id=almond_id,
        field_id=field_id,
        planting_year=planting_year,
        row_percentage=row_percentage,
    )
    try:
        db.session.add(planting)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to add field planting'}, 500

    return jsonify({
        'id': planting.id,
        'field_id': planting.field_id,
        'almond_id': planting.almond_id,
        'row_percentage': planting.row_percentage,
        'planting_year': planting.planting_year,
        'almond_name': almond.variety_name,
        'est_yield_per': float(almond.est_yield_lbs_per_acre),
        'est_profit_per': float(almond.est_profit_per_lb),
    }), 201


@app.route('/field-plantings/<int:planting_id>', methods=['PUT', 'PATCH'])
def update_field_planting(planting_id):
    planting = db.session.get(Field_plantings, planting_id)
    if planting is None:
        return {'error': 'Field planting not found'}, 404

    current_field = db.session.get(Field_blocks, planting.field_id)
    if current_field is None:
        return {'error': 'Field not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    updated = False
    target_field_id = planting.field_id
    new_almond_id = planting.almond_id
    new_year = planting.planting_year
    new_pct = planting.row_percentage

    if 'field_id' in data:
        raw_field_id = data['field_id']
        if raw_field_id is None or isinstance(raw_field_id, bool) or (isinstance(raw_field_id, float) and not raw_field_id.is_integer()):
            return {'error': 'field_id must be an integer'}, 400
        try:
            target_field_id = int(raw_field_id)
        except (TypeError, ValueError):
            return {'error': 'field_id must be an integer'}, 400
        target_field = db.session.get(Field_blocks, target_field_id)
        if target_field is None:
            return {'error': 'Field not found'}, 404
        if target_field.ranch_id != current_field.ranch_id:
            return {'error': 'Field does not belong to this ranch'}, 400
        updated = True

    if 'almond_id' in data:
        raw_almond_id = data['almond_id']
        if raw_almond_id is None or isinstance(raw_almond_id, bool) or (isinstance(raw_almond_id, float) and not raw_almond_id.is_integer()):
            return {'error': 'almond_id must be an integer'}, 400
        try:
            new_almond_id = int(raw_almond_id)
        except (TypeError, ValueError):
            return {'error': 'almond_id must be an integer'}, 400
        if db.session.get(Almonds, new_almond_id) is None:
            return {'error': 'Almond variety not found'}, 404
        updated = True

    if 'planting_year' in data:
        raw_year = data['planting_year']
        if raw_year is None or isinstance(raw_year, bool) or not isinstance(raw_year, (str, int)):
            return {'error': 'planting_year must be a non-empty string or integer'}, 400
        new_year = str(raw_year).strip()
        if not new_year:
            return {'error': 'planting_year must be a non-empty string'}, 400
        updated = True

    if 'row_percentage' in data:
        raw_pct = data['row_percentage']
        if raw_pct is None or isinstance(raw_pct, bool) or (isinstance(raw_pct, float) and not raw_pct.is_integer()):
            return {'error': 'row_percentage must be an integer'}, 400
        try:
            new_pct = int(raw_pct)
        except (TypeError, ValueError):
            return {'error': 'row_percentage must be an integer'}, 400
        if new_pct < 1 or new_pct > 100:
            return {'error': 'row_percentage must be between 1 and 100'}, 400
        updated = True

    if not updated:
        return {'error': 'No valid fields provided to update'}, 400

    if new_pct is not None:
        existing = db.session.scalars(select(Field_plantings).where(Field_plantings.field_id == target_field_id,Field_plantings.id != planting.id,)).all()
        total_other = 0
        for p in existing:
            if p.row_percentage is not None:
                total_other += p.row_percentage
        if total_other + new_pct > 100:
            return {'error': f'Total row_percentage for field cannot exceed 100 (other plantings use {total_other})'}, 400

    try:
        planting.field_id = target_field_id
        planting.almond_id = new_almond_id
        planting.planting_year = new_year
        planting.row_percentage = new_pct
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to update field planting'}, 500

    almond = db.session.get(Almonds, planting.almond_id)
    return jsonify({
        'id': planting.id,
        'field_id': planting.field_id,
        'almond_id': planting.almond_id,
        'row_percentage': planting.row_percentage,
        'planting_year': planting.planting_year,
        'almond_name': almond.variety_name if almond is not None else None,
        'est_yield_per': float(almond.est_yield_lbs_per_acre) if almond is not None else None,
        'est_profit_per': float(almond.est_profit_per_lb) if almond is not None else None,
    }), 200

@app.route('/field-plantings/<int:planting_id>', methods=['DELETE'])
def delete_field_planting(planting_id):
    planting = db.session.get(Field_plantings, planting_id)
    if planting is None:
        return {'error': 'Field planting not found'}, 404

    try:
        db.session.delete(planting)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to delete field planting'}, 500

    return jsonify({'message': 'Field planting deleted', 'id': planting_id}), 200


# Inventory
@app.route('/inventory/<int:ranch_id>', methods=['POST'])
def add_inventory_item(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    if 'product_id' not in data or data['product_id'] is None:
        return {'error': 'product_id is required'}, 400
    raw_product_id = data['product_id']
    try:
        product_id = int(raw_product_id)
    except (TypeError, ValueError):
        return {'error': 'product_id must be an integer'}, 400

    product = db.session.get(Products, product_id)
    if product is None:
        return {'error': 'Product not found'}, 404

    if 'current_stock' not in data or data['current_stock'] is None:
        return {'error': 'current_stock is required'}, 400
    raw_stock = data['current_stock']
    try:
        current_stock = round(float(raw_stock), 2)
    except (TypeError, ValueError):
        return {'error': 'current_stock must be a valid number'}, 400
    if current_stock < 0:
        return {'error': 'current_stock must be a non-negative number'}, 400

    threshold = 0.0
    if 'threshold' in data and data['threshold'] is not None:
        raw_threshold = data['threshold']
        if isinstance(raw_threshold, bool):
            return {'error': 'threshold must be a valid number'}, 400
        try:
            threshold = float(raw_threshold)
        except (TypeError, ValueError):
            return {'error': 'threshold must be a valid number'}, 400
        if threshold < 0:
            return {'error': 'threshold must be a non-negative number'}, 400

    inv = Inventories(
        ranch_id=ranch_id,
        product_id=product_id,
        current_stock=current_stock,
        threshold=threshold,
    )
    try:
        db.session.add(inv)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to add inventory item'}, 500

    curr_stock = float(inv.current_stock) if inv.current_stock is not None else 0.0
    inv_threshold = float(inv.threshold) if inv.threshold is not None else 0.0
    if curr_stock < inv_threshold:
        stock_status = 'Critically Low Stock'
    elif curr_stock < inv_threshold * 1.1:
        stock_status = 'Low Stock'
    else:
        stock_status = 'Well-stocked'

    return jsonify({
        'id': inv.id,
        'product_id': product.id,
        'product_name': product.product_name,
        'category': product.category,
        'current_stock': curr_stock,
        'threshold': inv_threshold,
        'unit': product.unit_of_measure,
        'unit_cost': float(product.unit_cost),
        'stock_status': stock_status,
    }), 201

@app.route('/inventory/<int:inventory_id>', methods=['PUT', 'PATCH'])
def update_inventory_item(inventory_id):
    inv = db.session.get(Inventories, inventory_id)
    if inv is None:
        return {'error': 'Inventory item not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    updated = False

    if 'product_id' in data:
        raw_product_id = data['product_id']
        try:
            product_id = int(raw_product_id)
        except (TypeError, ValueError):
            return {'error': 'product_id must be an integer'}, 400
        if db.session.get(Products, product_id) is None:
            return {'error': 'Product not found'}, 404
        inv.product_id = product_id
        updated = True

    if 'current_stock' in data:
        raw_stock = data['current_stock']
        try:
            current_stock = round(float(raw_stock), 2)
        except (TypeError, ValueError):
            return {'error': 'current_stock must be a valid number'}, 400
        if current_stock < 0:
            return {'error': 'current_stock must be a non-negative number'}, 400
        inv.current_stock = current_stock
        updated = True

    if 'threshold' in data:
        raw_threshold = data['threshold']
        try:
            threshold = float(raw_threshold)
        except (TypeError, ValueError):
            return {'error': 'threshold must be a valid number'}, 400
        if threshold < 0:
            return {'error': 'threshold must be a non-negative number'}, 400
        inv.threshold = threshold
        updated = True

    if not updated:
        return {'error': 'No valid fields provided to update'}, 400

    try:
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to update inventory item'}, 500

    product = db.session.get(Products, inv.product_id)
    curr_stock = float(inv.current_stock) if inv.current_stock is not None else 0.0
    inv_threshold = float(inv.threshold) if inv.threshold is not None else 0.0
    if curr_stock < inv_threshold:
        stock_status = 'Critically Low Stock'
    elif curr_stock < inv_threshold * 1.1:
        stock_status = 'Low Stock'
    else:
        stock_status = 'Well-stocked'

    return jsonify({
        'id': inv.id,
        'product_id': product.id,
        'product_name': product.product_name,
        'category': product.category,
        'current_stock': curr_stock,
        'threshold': inv_threshold,
        'unit': product.unit_of_measure,
        'unit_cost': float(product.unit_cost),
        'stock_status': stock_status,
    }), 200

@app.route('/inventory/<int:inventory_id>', methods=['DELETE'])
def delete_inventory_item(inventory_id):
    inv = db.session.get(Inventories, inventory_id)
    if inv is None:
        return {'error': 'Inventory item not found'}, 404

    try:
        apps = db.session.scalars(
            select(Chem_applications).where(Chem_applications.inventory_id == inventory_id)
        ).all()
        for app_row in apps:
            db.session.delete(app_row)
        db.session.delete(inv)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to delete inventory item'}, 500

    return jsonify({'message': 'Inventory item deleted', 'id': inventory_id}), 200


# Crews
@app.route('/crews/<int:ranch_id>', methods=['POST'])
def add_crew(ranch_id):
    ranch = db.session.get(Ranches, ranch_id)
    if ranch is None:
        return {'error': 'Ranch not found'}, 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    if 'field_id' not in data or data['field_id'] is None:
        return {'error': 'field_id is required'}, 400
    raw_field_id = data['field_id']
    try:
        field_id = int(raw_field_id)
    except (TypeError, ValueError):
        return {'error': 'field_id must be an integer'}, 400

    field = db.session.get(Field_blocks, field_id)
    if field is None:
        return {'error': 'Field not found'}, 404
    if field.ranch_id != ranch_id:
        return {'error': 'Field does not belong to this ranch'}, 400

    if 'supervisor_id' not in data or data['supervisor_id'] is None:
        return {'error': 'supervisor_id is required'}, 400
    raw_supervisor_id = data['supervisor_id']
    try:
        supervisor_id = int(raw_supervisor_id)
    except (TypeError, ValueError):
        return {'error': 'supervisor_id must be an integer'}, 400

    supervisor = db.session.get(Users, supervisor_id)
    if supervisor is None:
        return {'error': 'Supervisor not found'}, 404
    if supervisor.role != 'Supervisor':
        return {'error': 'Assigned user must have the Supervisor role'}, 400

    raw_work_date = data.get('work_date')
    if raw_work_date is None:
        work_date = None
    else:
        trimmed = raw_work_date.strip()
        work_date = trimmed if trimmed else None

    worker_ids = []
    if 'worker_ids' in data and data['worker_ids'] is not None:
        raw_worker_ids = data['worker_ids']
        seen = set()
        for raw_wid in raw_worker_ids:
            try:
                wid = int(raw_wid)
            except (TypeError, ValueError):
                return {'error': 'worker_ids items must be an integer'}, 400
            if wid not in seen:
                seen.add(wid)
                worker_ids.append(wid)
        if worker_ids:
            workers = db.session.scalars(select(Workers).where(Workers.id.in_(worker_ids))).all()
            workers_by_id = {w.id: w for w in workers}
            for wid in worker_ids:
                worker = workers_by_id.get(wid)
                if worker is None:
                    return {'error': f'Worker {wid} not found'}, 404
                if worker.ranch_id != ranch_id:
                    return {'error': f'Worker {wid} does not belong to this ranch'}, 400

    crew = Crews(
        supervisor_id=supervisor_id,
        field_id=field_id,
        work_date=work_date,
    )
    try:
        db.session.add(crew)
        db.session.flush()
        for wid in worker_ids:
            db.session.add(Crew_members(worker_id=wid, crew_id=crew.id))
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to add crew'}, 500

    member_rows = db.session.execute(select(Crew_members, Workers)
                                    .join(Workers, Workers.id == Crew_members.worker_id)
                                    .where(Crew_members.crew_id == crew.id)
                                    .order_by(Crew_members.id)
    )
    member_details = []
    member_names = []
    for cm, worker in member_rows:
        member_names.append(worker.full_name)
        member_details.append({
            'crew_member_id': cm.id,
            'worker_id': worker.id,
            'full_name': worker.full_name,
            'hourly_rate': worker.hourly_rate,
            'able_to_spray': worker.able_to_spray,
            'hours_worked': cm.hours_worked,
            'hours_approved_status': cm.hours_approved_status,
        })

    return jsonify({
        'id': crew.id,
        'supervisor_id': supervisor.id,
        'supervisor': supervisor.full_name,
        'field_id': crew.field_id,
        'work_date': crew.work_date,
        'members': member_names,
        'member_details': member_details,
    }), 201

@app.route('/crews/<int:crew_id>', methods=['PUT', 'PATCH'])
def update_crew(crew_id):
    crew = db.session.get(Crews, crew_id)
    if crew is None:
        return {'error': 'Crew not found'}, 404

    current_field = db.session.get(Field_blocks, crew.field_id)
    if current_field is None:
        return {'error': 'Field not found'}, 404
    ranch_id = current_field.ranch_id

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return {'error': 'JSON body is required'}, 400

    updated = False

    if 'field_id' in data:
        raw_field_id = data['field_id']
        try:
            field_id = int(raw_field_id)
        except (TypeError, ValueError):
            return {'error': 'field_id must be an integer'}, 400
        target_field = db.session.get(Field_blocks, field_id)
        if target_field is None:
            return {'error': 'Field not found'}, 404
        if target_field.ranch_id != ranch_id:
            return {'error': 'Field does not belong to this ranch'}, 400
        crew.field_id = field_id
        updated = True

    if 'supervisor_id' in data:
        raw_supervisor_id = data['supervisor_id']
        try:
            supervisor_id = int(raw_supervisor_id)
        except (TypeError, ValueError):
            return {'error': 'supervisor_id must be an integer'}, 400
        supervisor = db.session.get(Users, supervisor_id)
        if supervisor is None:
            return {'error': 'Supervisor not found'}, 404
        if supervisor.role != 'Supervisor':
            return {'error': 'Assigned user must have the Supervisor role'}, 400
        crew.supervisor_id = supervisor_id
        updated = True

    if 'work_date' in data:
        raw_work_date = data['work_date']
        if raw_work_date is None:
            crew.work_date = None
        else:
            trimmed = raw_work_date.strip()
            crew.work_date = trimmed if trimmed else None
        updated = True

    new_worker_ids = None
    if 'worker_ids' in data:
        raw_worker_ids = data['worker_ids']
        seen = set()
        new_worker_ids = []
        for raw_wid in raw_worker_ids:
            try:
                wid = int(raw_wid)
            except (TypeError, ValueError):
                return {'error': 'worker_ids items must be an integer'}, 400
            if wid not in seen:
                seen.add(wid)
                new_worker_ids.append(wid)
        if new_worker_ids:
            workers = db.session.scalars(select(Workers).where(Workers.id.in_(new_worker_ids))).all()
            workers_by_id = {w.id: w for w in workers}
            for wid in new_worker_ids:
                worker = workers_by_id.get(wid)
                if worker is None:
                    return {'error': f'Worker {wid} not found'}, 404
                if worker.ranch_id != ranch_id:
                    return {'error': f'Worker {wid} does not belong to this ranch'}, 400
        updated = True

    if not updated:
        return {'error': 'No valid fields provided to update'}, 400

    try:
        if new_worker_ids is not None:
            existing_members = db.session.scalars(
                select(Crew_members).where(Crew_members.crew_id == crew_id)
            ).all()
            existing_by_worker = {cm.worker_id: cm for cm in existing_members}
            desired_set = set(new_worker_ids)

            for cm in existing_members:
                if cm.worker_id not in desired_set:
                    apps = db.session.scalars(
                        select(Chem_applications).where(Chem_applications.crew_member_id == cm.id)
                    ).all()
                    for app_row in apps:
                        db.session.delete(app_row)
                    db.session.delete(cm)

            for wid in new_worker_ids:
                if wid not in existing_by_worker:
                    db.session.add(Crew_members(worker_id=wid, crew_id=crew_id))

        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to update crew'}, 500

    supervisor = db.session.get(Users, crew.supervisor_id)
    member_rows = db.session.execute(select(Crew_members, Workers)
                                    .join(Workers, Workers.id == Crew_members.worker_id)
                                    .where(Crew_members.crew_id == crew.id)
                                    .order_by(Crew_members.id)
    )
    member_details = []
    member_names = []
    for cm, worker in member_rows:
        member_names.append(worker.full_name)
        member_details.append({
            'crew_member_id': cm.id,
            'worker_id': worker.id,
            'full_name': worker.full_name,
            'hourly_rate': worker.hourly_rate,
            'able_to_spray': worker.able_to_spray,
            'hours_worked': cm.hours_worked,
            'hours_approved_status': cm.hours_approved_status,
        })

    return jsonify({
        'id': crew.id,
        'supervisor_id': supervisor.id,
        'supervisor': supervisor.full_name,
        'field_id': crew.field_id,
        'work_date': crew.work_date,
        'members': member_names,
        'member_details': member_details,
    }), 200

@app.route('/crews/<int:crew_id>', methods=['DELETE'])
def delete_crew(crew_id):
    crew = db.session.get(Crews, crew_id)
    if crew is None:
        return {'error': 'Crew not found'}, 404

    try:
        crew_members = db.session.scalars(
            select(Crew_members).where(Crew_members.crew_id == crew_id)
        ).all()
        for cm in crew_members:
            apps = db.session.scalars(
                select(Chem_applications).where(Chem_applications.crew_member_id == cm.id)
            ).all()
            for app_row in apps:
                db.session.delete(app_row)
            db.session.delete(cm)
        db.session.delete(crew)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return {'error': 'Failed to delete crew'}, 500

    return jsonify({'message': 'Crew deleted', 'id': crew_id}), 200

def main():
    with app.app_context():
        db.create_all()
if __name__ == "__main__":
    app.run(debug=True)