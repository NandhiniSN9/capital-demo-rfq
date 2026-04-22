# Deployment Guide - Capital Markets RFQ Intelligence Agent

## 📦 Pre-Deployment Checklist

Before deploying to a new environment, gather the following information from the target Databricks workspace:

### Required Information

1. **Databricks Workspace URL** (e.g., `https://your-workspace.cloud.databricks.com`)
2. **SQL Warehouse ID** (from Compute → SQL Warehouses)
3. **Unity Catalog Name** (your catalog name)
4. **Schema Name** (your schema name within the catalog)
5. **Genie Space ID** (from Databricks Genie)
6. **Model Serving Endpoint Name** (for the unified intelligence agent)

---

## 🔧 Configuration Changes Required

### 1. **app.yaml** (CRITICAL - Must Update)

Location: `app.yaml` (root directory)

**Changes Required:**

```yaml
env:
  # ✏️ CHANGE: Your Databricks workspace URL
  - name: DATABRICKS_HOST
    value: "https://YOUR-WORKSPACE.cloud.databricks.com"
  
  # ✏️ CHANGE: Your SQL Warehouse HTTP path
  # Find this in: Compute → SQL Warehouses → [Your Warehouse] → Connection Details
  - name: DATABRICKS_SQL_HTTP_PATH
    value: "/sql/1.0/warehouses/YOUR-WAREHOUSE-ID"
  
  # ✏️ CHANGE: Your Unity Catalog name
  - name: DATABRICKS_CATALOG
    value: "your_catalog_name"
  
  # ✏️ CHANGE: Your schema name
  - name: DATABRICKS_SCHEMA
    value: "your_schema_name"
  
  # ✏️ CHANGE: Your Genie Space ID
  # Find this in: Databricks Genie → Space Settings
  - name: RFQ_INTELLIGENCE_GENIE_SPACE_ID
    value: "YOUR-GENIE-SPACE-ID"
  
  # ✏️ CHANGE: Your workspace URL (same as DATABRICKS_HOST)
  - name: LLM_ENDPOINT_URL
    value: "https://YOUR-WORKSPACE.cloud.databricks.com/serving-endpoints"
  
  # ⚠️ OPTIONAL: Change log level (INFO, DEBUG, WARNING, ERROR)
  - name: LOG_LEVEL
    value: "INFO"
  
  # ℹ️ NO CHANGE NEEDED: This is auto-populated by Databricks Apps
  - name: DATABRICKS_SERVING_ENDPOINT
    valueFrom: "DATABRICKS_SERVING_ENDPOINT"
```

---

### 2. **Database Schema Setup** (CRITICAL - Must Create)

The app requires the following tables in your Unity Catalog. Run these SQL scripts in your target workspace:

#### **Sessions Table**
```sql
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.sessions (
  session_id STRING NOT NULL,
  user_id STRING NOT NULL,
  simulation STRING,
  persona STRING,
  agent_type STRING DEFAULT 'rfq',
  session_title STRING,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT current_timestamp(),
  updated_at TIMESTAMP DEFAULT current_timestamp(),
  PRIMARY KEY (session_id)
);
```

#### **Conversations Table**
```sql
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.conversations (
  conversation_id STRING NOT NULL,
  session_id STRING NOT NULL,
  user_message STRING,
  agent_response STRING,
  response_status STRING DEFAULT 'inprogress',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT current_timestamp(),
  updated_at TIMESTAMP DEFAULT current_timestamp(),
  PRIMARY KEY (conversation_id),
  FOREIGN KEY (session_id) REFERENCES {catalog}.{schema}.sessions(session_id)
);
```

#### **Token Consumption Table**
```sql
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.token_consumption (
  token_id STRING NOT NULL,
  conversation_id STRING,
  session_id STRING,
  usage_type STRING,
  model_name STRING,
  input_tokens INT,
  output_tokens INT,
  total_tokens INT,
  created_at TIMESTAMP DEFAULT current_timestamp(),
  PRIMARY KEY (token_id)
);
```

#### **Error Logs Table**
```sql
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.error_logs (
  error_id STRING NOT NULL,
  user_id STRING,
  error_code STRING,
  error_type STRING,
  error_message STRING,
  created_at TIMESTAMP DEFAULT current_timestamp(),
  PRIMARY KEY (error_id)
);
```

#### **RFQ-Specific Tables** (if using RFQ features)
```sql
-- RFQ Trades
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.rfq_trades (
  rfq_id STRING NOT NULL,
  trader_id STRING,
  security STRING,
  side STRING,
  notional DOUBLE,
  spread DOUBLE,
  counterparty STRING,
  venue STRING,
  status STRING,
  pnl DOUBLE,
  time TIMESTAMP,
  PRIMARY KEY (rfq_id)
);

-- Bonds Reference Data
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.bonds (
  bond_id STRING NOT NULL,
  bond_display STRING,
  asset_class STRING,
  PRIMARY KEY (bond_id)
);

-- Firms Reference Data
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.firms (
  firm_id STRING NOT NULL,
  name STRING,
  firm_type STRING,
  PRIMARY KEY (firm_id)
);

-- Wallet Share Snapshots
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.wallet_share_snapshots (
  snapshot_id STRING NOT NULL,
  trader_id STRING,
  date DATE,
  wallet_share DOUBLE,
  PRIMARY KEY (snapshot_id)
);

-- TRACE Data
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.trace_data (
  trace_id STRING NOT NULL,
  bond_id STRING,
  trade_date DATE,
  price DOUBLE,
  volume DOUBLE,
  PRIMARY KEY (trace_id)
);
```

#### **Deal Agent Tables** (if using Deal Intelligence features)
```sql
CREATE TABLE IF NOT EXISTS {catalog}.{schema}.deal_session_messages (
  message_id STRING NOT NULL,
  session_id STRING NOT NULL,
  role STRING NOT NULL,
  content STRING,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT current_timestamp(),
  PRIMARY KEY (message_id)
);
```

---

### 3. **Databricks Resources Setup** (CRITICAL)

#### **A. SQL Warehouse**
1. Go to **Compute** → **SQL Warehouses**
2. Create or select an existing warehouse
3. Note the **Warehouse ID** from the connection details
4. Ensure the warehouse has access to your catalog/schema

#### **B. Model Serving Endpoint**
1. Go to **Serving** → **Serving Endpoints**
2. Create an endpoint named (e.g., `unified-intelligence-agent`)
3. Deploy your LLM model (e.g., Llama 3.3 70B or Claude Sonnet)
4. Note the endpoint name

#### **C. Genie Space**
1. Go to **Databricks Genie**
2. Create a new Genie Space
3. Connect it to your catalog/schema
4. Note the **Space ID** from the URL or settings

#### **D. Vector Search Index** (if using Deal Intelligence)
1. Go to **Compute** → **Vector Search**
2. Create a vector search endpoint
3. Create an index for document embeddings
4. Note the endpoint name and index name

---

### 4. **App Resources Configuration** (In Databricks Apps UI)

When creating the app in Databricks, add these resources:

#### **SQL Warehouse Resource**
- **Resource Type**: SQL Warehouse
- **Resource Key**: `DATABRICKS_SQL_WAREHOUSE_ID`
- **Warehouse**: Select your SQL warehouse
- **Permission**: `CAN_USE`

#### **Serving Endpoint Resource**
- **Resource Type**: Serving Endpoint
- **Resource Key**: `DATABRICKS_SERVING_ENDPOINT`
- **Endpoint**: Select your model serving endpoint
- **Permission**: `CAN_QUERY`

---

### 5. **Optional Configuration Files**

#### **A. .env file** (for local development only)
Create a `.env` file if testing locally:

```bash
DATABRICKS_HOST=https://your-workspace.cloud.databricks.com
DATABRICKS_TOKEN=your-personal-access-token
DATABRICKS_SQL_HTTP_PATH=/sql/1.0/warehouses/your-warehouse-id
DATABRICKS_CATALOG=your_catalog_name
DATABRICKS_SCHEMA=your_schema_name
RFQ_INTELLIGENCE_GENIE_SPACE_ID=your-genie-space-id
LLM_ENDPOINT_URL=https://your-workspace.cloud.databricks.com/serving-endpoints
LOG_LEVEL=INFO
```

⚠️ **DO NOT** commit `.env` to version control!

#### **B. requirements.txt** (usually no changes needed)
The `requirements.txt` should work as-is, but verify all packages are available in your environment.

---

## 📤 Deployment Steps

### **Option 1: Deploy via Databricks CLI** (Recommended)

1. **Install Databricks CLI** (v0.205+):
   ```bash
   # Windows
   winget install Databricks.DatabricksCLI
   
   # Mac/Linux
   brew install databricks/tap/databricks
   ```

2. **Authenticate**:
   ```bash
   databricks auth login --host https://your-workspace.cloud.databricks.com
   ```

3. **Extract the ZIP file** to a local directory

4. **Update `app.yaml`** with your environment values

5. **Upload files to workspace**:
   ```bash
   databricks workspace import-dir . "/Workspace/Users/your-email@company.com/capital-demo-rfq" --overwrite
   ```

6. **Create the app** (if it doesn't exist):
   ```bash
   databricks apps create capital-demo-rfq
   ```

7. **Deploy the app**:
   ```bash
   databricks apps deploy capital-demo-rfq
   ```

8. **Monitor deployment**:
   ```bash
   databricks apps get capital-demo-rfq
   databricks apps logs capital-demo-rfq
   ```

---

### **Option 2: Deploy via Databricks UI**

1. **Extract the ZIP file** to a local directory

2. **Update `app.yaml`** with your environment values

3. **Go to Databricks Workspace**:
   - Navigate to **Compute** → **Apps**
   - Click **Create App**

4. **Choose "Custom"** app type

5. **Configure the app**:
   - **Name**: `capital-demo-rfq`
   - **Description**: RFQ Intelligence Agent
   - **Compute Size**: Medium (or as needed)

6. **Add Resources**:
   - Add SQL Warehouse resource
   - Add Serving Endpoint resource

7. **Upload files**:
   - Use the Databricks workspace file browser
   - Upload all files to `/Workspace/Users/your-email@company.com/capital-demo-rfq`

8. **Deploy** from the Apps UI

---

## ✅ Post-Deployment Verification

### 1. **Check App Status**
```bash
databricks apps get capital-demo-rfq
```

Expected output:
```json
{
  "app_status": {
    "state": "RUNNING"
  },
  "compute_status": {
    "state": "ACTIVE"
  }
}
```

### 2. **Test Health Endpoints**
```bash
# Health check
curl https://your-app-url/api/health

# Ready check
curl https://your-app-url/api/ready
```

### 3. **Test Session Creation**
```bash
curl -X POST https://your-app-url/api/v1/session \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user",
    "intelligence": "rfq",
    "user_persona": "credit_trader",
    "simulation": "default",
    "agent_type": "rfq"
  }'
```

### 4. **Check Logs**
```bash
databricks apps logs capital-demo-rfq --tail-lines 50
```

---

## 🐛 Troubleshooting

### **App Crashes on Startup**

**Error**: `Error loading ASGI app. Attribute "app" not found in module "main"`

**Solution**: Ensure `app.yaml` has:
```yaml
command: ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

### **Database Connection Errors**

**Error**: `Failed to connect to SQL warehouse`

**Solutions**:
1. Verify `DATABRICKS_SQL_HTTP_PATH` is correct
2. Ensure SQL warehouse is running
3. Check service principal has `CAN_USE` permission on warehouse
4. Verify catalog/schema names are correct

---

### **Genie Query Failures**

**Error**: `Genie query failed`

**Solutions**:
1. Verify `RFQ_INTELLIGENCE_GENIE_SPACE_ID` is correct
2. Ensure Genie space has access to your catalog/schema
3. Check service principal has permissions to use Genie

---

### **Model Serving Errors**

**Error**: `Failed to call LLM endpoint`

**Solutions**:
1. Verify serving endpoint is deployed and running
2. Check `DATABRICKS_SERVING_ENDPOINT` resource is configured
3. Ensure service principal has `CAN_QUERY` permission

---

## 📝 Environment-Specific Checklist

Use this checklist when deploying to a new environment:

- [ ] Updated `DATABRICKS_HOST` in `app.yaml`
- [ ] Updated `DATABRICKS_SQL_HTTP_PATH` in `app.yaml`
- [ ] Updated `DATABRICKS_CATALOG` in `app.yaml`
- [ ] Updated `DATABRICKS_SCHEMA` in `app.yaml`
- [ ] Updated `RFQ_INTELLIGENCE_GENIE_SPACE_ID` in `app.yaml`
- [ ] Updated `LLM_ENDPOINT_URL` in `app.yaml`
- [ ] Created all required database tables
- [ ] Created/configured SQL Warehouse
- [ ] Created/configured Model Serving Endpoint
- [ ] Created/configured Genie Space
- [ ] Added SQL Warehouse resource to app
- [ ] Added Serving Endpoint resource to app
- [ ] Tested health endpoints
- [ ] Tested session creation
- [ ] Verified logs show no errors

---

## 🔐 Security Notes

1. **Never commit** `.env` files or credentials to version control
2. **Use service principals** for app authentication (auto-configured by Databricks Apps)
3. **Restrict SQL warehouse access** to only necessary catalogs/schemas
4. **Enable audit logging** in Databricks for compliance
5. **Use OAuth scopes** appropriately (configured in Authorization tab)

---

## 📞 Support

For issues during deployment:
1. Check app logs: `databricks apps logs capital-demo-rfq`
2. Verify all environment variables are set correctly
3. Ensure all database tables exist
4. Confirm all Databricks resources are accessible

---

## 📚 Additional Resources

- [Databricks Apps Documentation](https://docs.databricks.com/en/dev-tools/databricks-apps/index.html)
- [Unity Catalog Documentation](https://docs.databricks.com/en/data-governance/unity-catalog/index.html)
- [Databricks Genie Documentation](https://docs.databricks.com/en/genie/index.html)
- [Model Serving Documentation](https://docs.databricks.com/en/machine-learning/model-serving/index.html)
