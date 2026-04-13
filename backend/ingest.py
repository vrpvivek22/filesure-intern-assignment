import csv
import re
from datetime import datetime
import warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
from pymongo import MongoClient, ASCENDING


client = MongoClient("mongodb+srv://vivek:Vk25082003@nodeexpressproject.unlir6n.mongodb.net/filesure")
db = client["filesure"]
collection = db["company_records"]

collection.drop()
print("✅ Connected to MongoDB. Starting data ingestion...\n")



def normalize_status(raw):
    if not raw or str(raw).strip() == "":
        return "Unknown"

    s = str(raw).strip().lower()

    if s == "active":
        return "Active"
    elif s in ["strike off", "struck off", "strike-off"]:
        return "Strike Off"
    elif s in ["under liquidation", "under liq.", "under liq"]:
        return "Under Liquidation"
    elif s == "dormant":
        return "Dormant"
    else:
        return str(raw).strip().title()


def normalize_date(raw):
    if not raw or str(raw).strip() in ["", "nan", "NaN"]:
        return None

    raw = str(raw).strip()

    try:
        return datetime.strptime(raw, "%d-%m-%Y")
    except ValueError:
        pass

    try:
        return datetime.strptime(raw, "%Y/%m/%d")
    except ValueError:
        pass

    try:
        return datetime.strptime(raw, "%m/%d/%Y")
    except ValueError:
        pass

    try:
        return datetime.strptime(raw, "%d/%m/%Y")
    except ValueError:
        pass

    print(f"  ⚠️  Could not parse date: '{raw}' — storing as None")
    return None


def clean_capital(raw):
    if not raw or str(raw).strip() in ["", "nan", "NaN"]:
        return None

    digits = re.sub(r"[^\d]", "", str(raw).strip())
    return int(digits) if digits else None


def validate_email(raw):
    if not raw or str(raw).strip() in ["", "nan", "NaN"]:
        return None, False

    email = str(raw).strip().replace(" ", "").rstrip(".")

    pattern = r'^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$'
    is_valid = bool(re.match(pattern, email))

    return email, is_valid


def clean_text(raw):
    if not raw or str(raw).strip() in ["", "nan", "NaN"]:
        return None
    return str(raw).strip()


records = []
invalid_email_count = 0
blank_cin_count = 0

with open("../data/company_records.csv", "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)

    for i, row in enumerate(reader, start=1):

        cin             = clean_text(row.get("cin", ""))
        company_name    = clean_text(row.get("company_name", ""))
        status          = normalize_status(row.get("status", ""))
        inc_date        = normalize_date(row.get("incorporation_date", ""))
        state           = clean_text(row.get("state", ""))
        director_1      = clean_text(row.get("director_1", ""))
        director_2      = clean_text(row.get("director_2", ""))
        paid_up_capital = clean_capital(row.get("paid_up_capital", ""))
        last_filing     = normalize_date(row.get("last_filing_date", ""))
        email, email_ok = validate_email(row.get("email", ""))

        if cin is None:
            blank_cin_count += 1
            print(f"  ℹ️  Row {i}: No CIN for '{company_name}'")

        if not email_ok:
            invalid_email_count += 1
            if email:
                print(f"  ⚠️  Row {i}: Invalid email '{email}' for '{company_name}' — flagged")

        records.append({
            "cin":                cin,
            "company_name":       company_name,
            "status":             status,
            "incorporation_date": inc_date,
            "state":              state,
            "director_1":         director_1,
            "director_2":         director_2,
            "paid_up_capital":    paid_up_capital,
            "last_filing_date":   last_filing,
            "email":              email,
            "email_valid":        email_ok,
            "ingested_at":        datetime.utcnow(),
        })



if records:
    result = collection.insert_many(records)
    print(f"\n✅ Inserted {len(result.inserted_ids)} records into MongoDB.")
else:
    print("❌ No records to insert.")


collection.create_index([("status", ASCENDING)], name="idx_status")
collection.create_index([("state", ASCENDING)], name="idx_state")
collection.create_index(
    [("status", ASCENDING), ("state", ASCENDING)],
    name="idx_status_state"
)

collection.create_index(
    [("cin", ASCENDING)],
    unique=True,
    partialFilterExpression={"cin": {"$type": "string"}},
    name="idx_cin_unique"
)

print("✅ Indexes created: status, state, status+state (compound), cin (unique sparse)")



print("\n─────────────────────────────────")
print("📊 INGESTION SUMMARY")
print("─────────────────────────────────")
print(f"  Total records processed : {len(records)}")
print(f"  Records with blank CIN  : {blank_cin_count}")
print(f"  Records with bad email  : {invalid_email_count}")
print(f"  Records in MongoDB      : {collection.count_documents({})}")
print("─────────────────────────────────\n")
print("🎉 Done! Start the Node.js API next.")
