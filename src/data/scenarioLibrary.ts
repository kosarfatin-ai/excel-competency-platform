// FUNCEL : Excel Business Project Scenario Library v1.0 (Learner-Safe)
// Canonical source: Project_Scenario_Library_v1.0.json
// Release status: DESIGN_DRAFT_NOT_PRODUCTION_VALIDATED
// Security note: Evaluator-only fields (objective_checks, reference_solution_spec,
// hidden checks) are intentionally excluded from this client-facing module.
// Module relationship note: associated_existing_modules are learning navigation
// suggestions ONLY — they are NOT prerequisite locks.

export const SCENARIO_LIBRARY_VERSION = "1.0";
export const SCENARIO_RELEASE_STATUS = "DESIGN_DRAFT_NOT_PRODUCTION_VALIDATED";
export const SCENARIO_VARIATIONS_COUNT = 48;

export interface ScenarioField {
  name: string;
  type: string;
  meaning: string;
  example: string;
}

export interface ScenarioTable {
  table_name: string;
  estimated_rows: number;
  fields: ScenarioField[];
}

export interface AssociatedModuleLink {
  module_id: string;
  module_name: string;
  relationship: "associated_learning_only_not_prerequisite";
  mapped_catalog_modules: string[];
}

export interface ScenarioVariation {
  variation_id: string;
  title: string;
  fictional_profile: string;
  changed_context: string;
  dataset_changes: string;
  task_changes: string;
  preserved_learning_objectives: string;
  difficulty_equivalence: string;
}

export interface ScenarioBlueprint {
  project_id: string;
  title: string;
  category: string;
  difficulty: "Intermediate" | "Advanced";
  industry: string;
  fictional_company: string;
  company_profile: string;
  operating_region: string;
  data_period: string;
  business_background: string;
  workplace_request: string;
  business_problem: {
    primary: string;
    questions: string[];
    expected_decision: string;
  };
  dataset_blueprint: {
    sheets_or_tables: ScenarioTable[];
    relationships: string[];
    grain_notes: string;
  };
  controlled_data_quality_conditions: string[];
  task_requirements: string[];
  excel_competencies: {
    core: string[];
    supporting: string[];
    optional_or_alternative: string[];
    associated_existing_modules: AssociatedModuleLink[];
  };
  deliverables: string[];
  variation_recipes: ScenarioVariation[];
  status: string;
}

export interface ScenarioInstanceManifest {
  instance_id: string;
  source_blueprint_id: string;
  variation_id: string | null;
  generated_at_utc: string;
  semantic_fingerprint: string;
  dataset_version: string;
  generation_seed: string;
  rubric_version: string;
  release_status: string;
  data_is_synthetic: true;
}

export const SCENARIO_CATEGORIES: string[] = [
  "Sales & Revenue",
  "Inventory & Procurement",
  "Finance & Budget",
  "Marketing & Customer Analytics",
  "HR & Workforce",
  "Operations & Quality",
  "Logistics & Supply Chain",
  "Customer Service & Experience"
];

export const SCENARIO_BLUEPRINTS: ScenarioBlueprint[] = [
  {
    "project_id": "INT-SAL-001",
    "title": "Regional Sales Performance Review",
    "category": "Sales & Revenue",
    "difficulty": "Intermediate",
    "industry": "FMCG Distribution",
    "fictional_company": "PT Arunika Consumer Distribution",
    "company_profile": "Distributor menengah; multi-region sales dan beberapa kanal distribusi",
    "operating_region": "Sumatra",
    "data_period": "Jan-Jun 2026",
    "business_background": "Distributor produk kebutuhan harian ingin menilai pencapaian target sales dan kontribusi produk/kanal.",
    "workplace_request": "Review enam bulan. Bandingkan penjualan dengan target per sales representative dan wilayah; pisahkan transaksi batal.",
    "business_problem": {
      "primary": "Penjualan dan target tersimpan terpisah sehingga performa sales dan wilayah sulit dibandingkan.",
      "questions": [
        "Wilayah/sales mana mencapai target?",
        "Produk dan kanal mana paling berkontribusi?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Sales_Transactions",
          "estimated_rows": 8500,
          "fields": [
            {
              "name": "Transaction_ID",
              "type": "Text",
              "meaning": "ID transaksi",
              "example": "TRX-00001"
            },
            {
              "name": "Transaction_Date",
              "type": "Date",
              "meaning": "Tanggal transaksi",
              "example": "2026-01-03"
            },
            {
              "name": "Sales_Rep_ID",
              "type": "Text",
              "meaning": "ID sales",
              "example": "REP-014"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "ID pelanggan",
              "example": "CUS-101"
            },
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "ID produk",
              "example": "SKU-023"
            },
            {
              "name": "Quantity",
              "type": "Number",
              "meaning": "Jumlah unit",
              "example": "24"
            },
            {
              "name": "Unit_Price",
              "type": "Currency",
              "meaning": "Harga per unit",
              "example": "52000"
            },
            {
              "name": "Discount_Pct",
              "type": "Percentage",
              "meaning": "Diskon",
              "example": "0.05"
            },
            {
              "name": "Transaction_Status",
              "type": "Text",
              "meaning": "Status transaksi",
              "example": "Posted"
            },
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "ID kanal",
              "example": "CH-02"
            }
          ]
        },
        {
          "table_name": "Product_Master",
          "estimated_rows": 80,
          "fields": [
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "ID produk",
              "example": "SKU-023"
            },
            {
              "name": "Product_Name",
              "type": "Text",
              "meaning": "Nama produk",
              "example": "Minyak Goreng 1L"
            },
            {
              "name": "Category",
              "type": "Text",
              "meaning": "Kategori",
              "example": "Cooking Oil"
            },
            {
              "name": "Unit_Cost",
              "type": "Currency",
              "meaning": "Biaya per unit",
              "example": "43000"
            }
          ]
        },
        {
          "table_name": "Customer_Master",
          "estimated_rows": 600,
          "fields": [
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "ID pelanggan",
              "example": "CUS-101"
            },
            {
              "name": "Customer_Name",
              "type": "Text",
              "meaning": "Nama fiktif",
              "example": "Toko Sinar"
            },
            {
              "name": "Region_Code",
              "type": "Text",
              "meaning": "Kode wilayah",
              "example": "RG-01"
            },
            {
              "name": "Customer_Type",
              "type": "Text",
              "meaning": "Segmen",
              "example": "Wholesale"
            }
          ]
        },
        {
          "table_name": "Sales_Targets",
          "estimated_rows": 54,
          "fields": [
            {
              "name": "Target_ID",
              "type": "Text",
              "meaning": "ID target",
              "example": "TGT-014-202601"
            },
            {
              "name": "Sales_Rep_ID",
              "type": "Text",
              "meaning": "ID sales",
              "example": "REP-014"
            },
            {
              "name": "Target_Month",
              "type": "Date",
              "meaning": "Bulan target",
              "example": "2026-01-01"
            },
            {
              "name": "Target_Amount",
              "type": "Currency",
              "meaning": "Nilai target",
              "example": "120000000"
            }
          ]
        },
        {
          "table_name": "Sales_Rep_Master",
          "estimated_rows": 35,
          "fields": [
            {
              "name": "Sales_Rep_ID",
              "type": "Text",
              "meaning": "ID sales",
              "example": "REP-014"
            },
            {
              "name": "Sales_Rep_Name",
              "type": "Text",
              "meaning": "Nama fiktif",
              "example": "Dina Putri"
            },
            {
              "name": "Region_Code",
              "type": "Text",
              "meaning": "Wilayah sales",
              "example": "RG-01"
            },
            {
              "name": "Active_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            }
          ]
        },
        {
          "table_name": "Channel_Master",
          "estimated_rows": 6,
          "fields": [
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "ID kanal",
              "example": "CH-02"
            },
            {
              "name": "Channel_Name",
              "type": "Text",
              "meaning": "Nama kanal",
              "example": "Traditional Trade"
            }
          ]
        }
      ],
      "relationships": [
        "Sales_Transactions.Sales_Rep_ID -> Sales_Rep_Master",
        "Product_ID -> Product_Master",
        "Customer_ID -> Customer_Master",
        "Channel_ID -> Channel_Master",
        "Sales_Targets unique per rep and month"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Some cancelled transactions.",
      "Some discount values blank; apply zero only where data dictionary says blank means no discount.",
      "Repeated customer IDs are valid.",
      "Minor customer-name spacing inconsistencies."
    ],
    "task_requirements": [
      "Complete product, customer, rep and channel labels.",
      "Calculate net sales per transaction.",
      "Aggregate by rep, region, product, channel and month.",
      "Compare monthly sales with targets.",
      "Identify exceptions and key performance gaps."
    ],
    "excel_competencies": {
      "core": [
        "XLOOKUP/VLOOKUP",
        "SUMIFS",
        "COUNTIFS",
        "IF"
      ],
      "supporting": [
        "IFERROR",
        "TRIM",
        "Filter and sort",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "PivotTable as alternative summary"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-04",
          "module_name": "TRIM / TEXTSPLIT",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M06",
            "M07"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Completed sales workbook",
      "Target achievement summary",
      "Exception list",
      "Short manager recommendation"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-SAL-001-V01",
        "title": "Regional Beverage Distributor Review",
        "fictional_profile": "Beverage distributor with multi-pack SKUs and horeca accounts",
        "changed_context": "Evaluate regional targets after territory redesign.",
        "dataset_changes": "Change product attributes to beverage/pack size; retain customers, transactions, target and channel tables.",
        "task_changes": "Compare net sales and target attainment by pack, rep and region.",
        "preserved_learning_objectives": "Lookup, conditional aggregation, status logic and target comparison.",
        "difficulty_equivalence": "Similar rows and dimensions; no new mandatory formula complexity."
      },
      {
        "variation_id": "INT-SAL-001-V02",
        "title": "B2B Office Supplies Sales Review",
        "fictional_profile": "Office supplies distributor selling to institutions",
        "changed_context": "Assess sales performance by account segment and territory.",
        "dataset_changes": "Change product category/customer type and add account segment.",
        "task_changes": "Summarize sales by account segment, rep and region.",
        "preserved_learning_objectives": "Same lookup, aggregation and classification objectives.",
        "difficulty_equivalence": "No pricing optimization added."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-INV-001",
    "title": "Inventory Replenishment & Stock Monitoring",
    "category": "Inventory & Procurement",
    "difficulty": "Intermediate",
    "industry": "Consumer Electronics Distribution",
    "fictional_company": "PT NusaTech Distribution",
    "company_profile": "Distributor elektronik dengan 3 gudang dan 140 SKU",
    "operating_region": "Medan, Pekanbaru, Palembang",
    "data_period": "Jan-Jun 2026",
    "business_background": "Tim Inventory perlu mengetahui saldo stok per SKU-gudang dan barang yang harus direplenish.",
    "workplace_request": "Rekonsiliasi opening balance dan pergerakan stok. Bandingkan saldo dengan reorder point dan target stock.",
    "business_problem": {
      "primary": "Laporan stok belum menunjukkan ketersediaan secara konsisten per SKU dan gudang.",
      "questions": [
        "SKU-lokasi mana di bawah reorder point?",
        "Item mana perlu replenishment dan berapa kuantitasnya?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Stock_Movements",
          "estimated_rows": 5000,
          "fields": [
            {
              "name": "Movement_ID",
              "type": "Text",
              "meaning": "ID pergerakan",
              "example": "MOV-0001"
            },
            {
              "name": "Movement_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-01-04"
            },
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "ID SKU",
              "example": "SKU-041"
            },
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "Gudang",
              "example": "WH-01"
            },
            {
              "name": "Movement_Type",
              "type": "Text",
              "meaning": "IN OUT ADJUSTMENT",
              "example": "OUT"
            },
            {
              "name": "Quantity_Signed",
              "type": "Number",
              "meaning": "Kuantitas bertanda",
              "example": "12"
            },
            {
              "name": "Reference_ID",
              "type": "Text",
              "meaning": "Dokumen sumber",
              "example": "SO-203"
            },
            {
              "name": "Movement_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Posted"
            }
          ]
        },
        {
          "table_name": "Product_Master",
          "estimated_rows": 140,
          "fields": [
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "ID SKU",
              "example": "SKU-041"
            },
            {
              "name": "Product_Name",
              "type": "Text",
              "meaning": "Nama produk",
              "example": "Wireless Router"
            },
            {
              "name": "Category",
              "type": "Text",
              "meaning": "Kategori",
              "example": "Networking"
            },
            {
              "name": "Unit_Cost",
              "type": "Currency",
              "meaning": "Biaya unit",
              "example": "425000"
            }
          ]
        },
        {
          "table_name": "Warehouse_Master",
          "estimated_rows": 3,
          "fields": [
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "ID gudang",
              "example": "WH-01"
            },
            {
              "name": "Warehouse_Name",
              "type": "Text",
              "meaning": "Nama gudang",
              "example": "Medan DC"
            },
            {
              "name": "Region",
              "type": "Text",
              "meaning": "Wilayah",
              "example": "North Sumatra"
            }
          ]
        },
        {
          "table_name": "Reorder_Policy",
          "estimated_rows": 420,
          "fields": [
            {
              "name": "Policy_ID",
              "type": "Text",
              "meaning": "ID policy",
              "example": "POL-041-01"
            },
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "SKU-041"
            },
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "Gudang",
              "example": "WH-01"
            },
            {
              "name": "Opening_Stock",
              "type": "Number",
              "meaning": "Saldo awal",
              "example": "80"
            },
            {
              "name": "Reorder_Point",
              "type": "Number",
              "meaning": "Titik pesan ulang",
              "example": "25"
            },
            {
              "name": "Target_Stock",
              "type": "Number",
              "meaning": "Target stok",
              "example": "80"
            },
            {
              "name": "Lead_Time_Days",
              "type": "Number",
              "meaning": "Lead time",
              "example": "7"
            }
          ]
        }
      ],
      "relationships": [
        "Stock_Movements.SKU_ID -> Product_Master",
        "Stock_Movements.Warehouse_ID -> Warehouse_Master",
        "Reorder_Policy unique per SKU + Warehouse"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Cancelled movements.",
      "SKU without movement but positive opening stock.",
      "Legitimate negative adjustments.",
      "Some SKU-location pairs lack policy."
    ],
    "task_requirements": [
      "Calculate on-hand balance per SKU-location.",
      "Lookup product and warehouse labels.",
      "Compare balance to reorder point.",
      "Calculate indicative replenishment quantity.",
      "Summarize shortages by warehouse and category."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "TRIM",
        "Filtering",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-04",
          "module_name": "TRIM / TEXTSPLIT",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M06",
            "M07"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Stock monitoring workbook",
      "Replenishment list",
      "Warehouse summary"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-INV-001-V01",
        "title": "Restaurant Ingredient Stock Review",
        "fictional_profile": "Restaurant group with central kitchen and outlets",
        "changed_context": "Monitor ingredient stock and restocking by location.",
        "dataset_changes": "Replace SKU with ingredients, warehouse with kitchen/outlet, add unit and storage type.",
        "task_changes": "Calculate balance and reorder flags by ingredient/location.",
        "preserved_learning_objectives": "Stock roll-forward and reorder logic.",
        "difficulty_equivalence": "Keep comparable movement volume and dimensions."
      },
      {
        "variation_id": "INT-INV-001-V02",
        "title": "Industrial Spare Parts Stock Monitoring",
        "fictional_profile": "Industrial spare-part distributor",
        "changed_context": "Longer lead times make low stock more urgent.",
        "dataset_changes": "Use part numbers, add criticality as context; same movement and reorder policy logic.",
        "task_changes": "Identify shortage and restock priorities by depot.",
        "preserved_learning_objectives": "Same formulas and stock control objective.",
        "difficulty_equivalence": "Criticality is contextual, not a new mandatory model."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-FIN-001",
    "title": "Departmental Budget Utilization Review",
    "category": "Finance & Budget",
    "difficulty": "Intermediate",
    "industry": "Professional Services",
    "fictional_company": "PT Veritas Advisory Indonesia",
    "company_profile": "Konsultan profesional dengan 5 departemen",
    "operating_region": "Jakarta dan Surabaya",
    "data_period": "Jan-Jun 2026",
    "business_background": "Finance membandingkan realisasi transaksi yang disetujui dengan alokasi bulanan setiap departemen dan kategori.",
    "workplace_request": "Siapkan laporan penggunaan anggaran enam bulan; kelompokkan approved expenses dan bandingkan dengan budget pada grain bulan-departemen-kategori.",
    "business_problem": {
      "primary": "Realisasi dan alokasi belum tersaji pada grain yang sama.",
      "questions": [
        "Departemen/kategori mana paling banyak menyerap anggaran?",
        "Mana yang melampaui anggaran?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Expense_Transactions",
          "estimated_rows": 3200,
          "fields": [
            {
              "name": "Expense_ID",
              "type": "Text",
              "meaning": "ID transaksi",
              "example": "EXP-0001"
            },
            {
              "name": "Transaction_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-01-05"
            },
            {
              "name": "Department_ID",
              "type": "Text",
              "meaning": "Departemen",
              "example": "DPT-02"
            },
            {
              "name": "Category_ID",
              "type": "Text",
              "meaning": "Kategori",
              "example": "CAT-04"
            },
            {
              "name": "Amount",
              "type": "Currency",
              "meaning": "Nilai biaya",
              "example": "1850000"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Status approval",
              "example": "Approved"
            }
          ]
        },
        {
          "table_name": "Department_Master",
          "estimated_rows": 5,
          "fields": [
            {
              "name": "Department_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "DPT-02"
            },
            {
              "name": "Department_Name",
              "type": "Text",
              "meaning": "Nama departemen",
              "example": "Advisory"
            },
            {
              "name": "Department_Head",
              "type": "Text",
              "meaning": "Kepala fiktif",
              "example": "Nadia Putri"
            }
          ]
        },
        {
          "table_name": "Expense_Category",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Category_ID",
              "type": "Text",
              "meaning": "ID kategori",
              "example": "CAT-04"
            },
            {
              "name": "Category_Name",
              "type": "Text",
              "meaning": "Kategori",
              "example": "Travel"
            },
            {
              "name": "Cost_Type",
              "type": "Text",
              "meaning": "Biaya tetap/variabel",
              "example": "Variable"
            }
          ]
        },
        {
          "table_name": "Budget_Allocation",
          "estimated_rows": 60,
          "fields": [
            {
              "name": "Budget_ID",
              "type": "Text",
              "meaning": "ID budget",
              "example": "BUD-02-04-01"
            },
            {
              "name": "Department_ID",
              "type": "Text",
              "meaning": "Departemen",
              "example": "DPT-02"
            },
            {
              "name": "Category_ID",
              "type": "Text",
              "meaning": "Kategori",
              "example": "CAT-04"
            },
            {
              "name": "Budget_Month",
              "type": "Date",
              "meaning": "Bulan budget",
              "example": "2026-01-01"
            },
            {
              "name": "Budget_Amount",
              "type": "Currency",
              "meaning": "Anggaran",
              "example": "25000000"
            }
          ]
        }
      ],
      "relationships": [
        "Transaction Department_ID -> Department_Master",
        "Category_ID -> Expense_Category",
        "Budget unique by department-category-month"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Pending and Rejected transactions.",
      "Departments may have no transaction in some budget category.",
      "Dates cross month-end.",
      "Description text has extra spaces."
    ],
    "task_requirements": [
      "Lookup department and category.",
      "Aggregate approved expenses by month/dept/category.",
      "Compare with allocated budget.",
      "Calculate variance and over-budget flag.",
      "Identify the largest variances."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "TRIM",
        "Date criteria",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-04",
          "module_name": "TRIM / TEXTSPLIT",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M06",
            "M07"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Budget utilization workbook",
      "Variance summary",
      "Exception list",
      "Finance commentary"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-FIN-001-V01",
        "title": "Training Institution Budget Review",
        "fictional_profile": "Professional training provider",
        "changed_context": "Compare instructor, venue and programme expenses with monthly allocation.",
        "dataset_changes": "Replace departments with programme units and expense categories with training costs.",
        "task_changes": "Analyze actual vs budget by programme/category.",
        "preserved_learning_objectives": "Aggregation, lookup and variance.",
        "difficulty_equivalence": "Same number of groups and time periods."
      },
      {
        "variation_id": "INT-FIN-001-V02",
        "title": "Property Management Expense Review",
        "fictional_profile": "Commercial property management company",
        "changed_context": "Control utilities, maintenance, security and administration costs.",
        "dataset_changes": "Use properties in place of departments and operational cost categories.",
        "task_changes": "Review variance by property-category-month.",
        "preserved_learning_objectives": "Same budget-control objectives.",
        "difficulty_equivalence": "No cost allocation model added."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-MKT-001",
    "title": "Digital Campaign Performance Assessment",
    "category": "Marketing & Customer Analytics",
    "difficulty": "Intermediate",
    "industry": "Education Technology",
    "fictional_company": "PT KelasKita Digital",
    "company_profile": "EdTech dengan multi-channel acquisition",
    "operating_region": "Indonesia",
    "data_period": "Apr-Sep 2026",
    "business_background": "Marketing perlu menghubungkan biaya dan hasil kampanye dengan pendaftaran dan enrollment tervalidasi.",
    "workplace_request": "Buat laporan kampanye per kanal/program; hitung CTR, cost per registration dan conversion ke enrollment.",
    "business_problem": {
      "primary": "Campaign performance dan enrollment records belum dapat dibandingkan pada satu laporan.",
      "questions": [
        "Kampanye/kanal mana menghasilkan registrasi dan enrollment?",
        "Mana yang efisien dari sisi biaya?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Campaign_Performance",
          "estimated_rows": 2400,
          "fields": [
            {
              "name": "Performance_ID",
              "type": "Text",
              "meaning": "ID record",
              "example": "CP-0001"
            },
            {
              "name": "Campaign_ID",
              "type": "Text",
              "meaning": "ID campaign",
              "example": "CMP-014"
            },
            {
              "name": "Activity_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-04-04"
            },
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "Kanal",
              "example": "CH-03"
            },
            {
              "name": "Spend",
              "type": "Currency",
              "meaning": "Biaya iklan",
              "example": "1250000"
            },
            {
              "name": "Impressions",
              "type": "Number",
              "meaning": "Impresi",
              "example": "42000"
            },
            {
              "name": "Clicks",
              "type": "Number",
              "meaning": "Klik",
              "example": "1250"
            },
            {
              "name": "Registrations",
              "type": "Number",
              "meaning": "Pendaftaran",
              "example": "85"
            }
          ]
        },
        {
          "table_name": "Campaign_Master",
          "estimated_rows": 75,
          "fields": [
            {
              "name": "Campaign_ID",
              "type": "Text",
              "meaning": "ID campaign",
              "example": "CMP-014"
            },
            {
              "name": "Campaign_Name",
              "type": "Text",
              "meaning": "Nama kampanye",
              "example": "Excel Bootcamp"
            },
            {
              "name": "Program_ID",
              "type": "Text",
              "meaning": "Program",
              "example": "PRG-02"
            },
            {
              "name": "Start_Date",
              "type": "Date",
              "meaning": "Mulai",
              "example": "2026-04-01"
            },
            {
              "name": "End_Date",
              "type": "Date",
              "meaning": "Akhir",
              "example": "2026-05-15"
            }
          ]
        },
        {
          "table_name": "Channel_Master",
          "estimated_rows": 6,
          "fields": [
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "ID kanal",
              "example": "CH-03"
            },
            {
              "name": "Channel_Name",
              "type": "Text",
              "meaning": "Nama kanal",
              "example": "Search Ads"
            },
            {
              "name": "Channel_Group",
              "type": "Text",
              "meaning": "Tipe kanal",
              "example": "Paid"
            }
          ]
        },
        {
          "table_name": "Enrollment_Summary",
          "estimated_rows": 1800,
          "fields": [
            {
              "name": "Enrollment_ID",
              "type": "Text",
              "meaning": "ID pendaftaran",
              "example": "ENR-0001"
            },
            {
              "name": "Campaign_ID",
              "type": "Text",
              "meaning": "Campaign attribution",
              "example": "CMP-014"
            },
            {
              "name": "Enrollment_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-04-09"
            },
            {
              "name": "Enrollment_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Confirmed"
            },
            {
              "name": "Revenue",
              "type": "Currency",
              "meaning": "Pendapatan",
              "example": "850000"
            }
          ]
        }
      ],
      "relationships": [
        "Campaign_Performance.Campaign_ID -> Campaign_Master",
        "Channel_ID -> Channel_Master",
        "Enrollment_Summary.Campaign_ID -> Campaign_Master"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Cancelled enrollments.",
      "Zero spend or impressions rows.",
      "Campaign spans multiple months.",
      "No confirmed enrollment for some campaigns."
    ],
    "task_requirements": [
      "Lookup campaign and channel.",
      "Aggregate spend/impressions/clicks/registrations/enrollments.",
      "Calculate CTR, cost per registration and conversion.",
      "Compare by channel, campaign and program.",
      "Recommend campaign review."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "TRIM",
        "Date grouping"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-04",
          "module_name": "TRIM / TEXTSPLIT",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M06",
            "M07"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Campaign analysis workbook",
      "Channel/campaign summary",
      "Efficiency KPIs",
      "Marketing recommendations"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-MKT-001-V01",
        "title": "Hotel Promotion Campaign Review",
        "fictional_profile": "Hotel group promoting stay packages and events",
        "changed_context": "Measure inquiries and confirmed bookings by campaign/channel.",
        "dataset_changes": "Replace registration with inquiry and confirmed booking; add property/program labels.",
        "task_changes": "Calculate cost per inquiry and booking conversion.",
        "preserved_learning_objectives": "Lookup, KPI calculations and aggregation.",
        "difficulty_equivalence": "Same complexity; no attribution modeling."
      },
      {
        "variation_id": "INT-MKT-001-V02",
        "title": "B2B Webinar Acquisition Assessment",
        "fictional_profile": "Professional services webinar acquisition",
        "changed_context": "Track qualified registrations and attendee conversion.",
        "dataset_changes": "Replace enrollment with qualified registration and attendance; keep campaign/channel masters.",
        "task_changes": "Compare cost per attendee and channel conversion.",
        "preserved_learning_objectives": "Same core formulas and analytical scope.",
        "difficulty_equivalence": "No multi-touch attribution model."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-HR-001",
    "title": "Workforce Attendance & Overtime Review",
    "category": "HR & Workforce",
    "difficulty": "Intermediate",
    "industry": "Hospitality",
    "fictional_company": "PT Purnama Bay Hospitality",
    "company_profile": "Hotel operator with 320 employees and 9 departments",
    "operating_region": "Bali",
    "data_period": "Apr-Sep 2026",
    "business_background": "HR needs a consolidated review of attendance, lateness, absences and approved overtime by department.",
    "workplace_request": "Review six months of attendance and overtime; distinguish Absent, Leave and Off; show approved overtime separately.",
    "business_problem": {
      "primary": "Attendance and overtime files do not provide a consistent department view.",
      "questions": [
        "Which departments have high overtime/absence?",
        "How do patterns change by month?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Attendance_Records",
          "estimated_rows": 9000,
          "fields": [
            {
              "name": "Attendance_ID",
              "type": "Text",
              "meaning": "ID record",
              "example": "ATT-0001"
            },
            {
              "name": "Employee_ID",
              "type": "Text",
              "meaning": "ID staff",
              "example": "EMP-014"
            },
            {
              "name": "Work_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-04-02"
            },
            {
              "name": "Shift_ID",
              "type": "Text",
              "meaning": "Shift",
              "example": "SH-02"
            },
            {
              "name": "Attendance_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Present"
            },
            {
              "name": "Late_Minutes",
              "type": "Number",
              "meaning": "Terlambat menit",
              "example": "12"
            }
          ]
        },
        {
          "table_name": "Employee_Master",
          "estimated_rows": 320,
          "fields": [
            {
              "name": "Employee_ID",
              "type": "Text",
              "meaning": "ID staff",
              "example": "EMP-014"
            },
            {
              "name": "Employee_Name",
              "type": "Text",
              "meaning": "Nama fiktif",
              "example": "Dina Putri"
            },
            {
              "name": "Department_ID",
              "type": "Text",
              "meaning": "Departemen",
              "example": "DPT-04"
            },
            {
              "name": "Employment_Status",
              "type": "Text",
              "meaning": "Status kerja",
              "example": "Active"
            },
            {
              "name": "Employment_Type",
              "type": "Text",
              "meaning": "Tipe kerja",
              "example": "Full-time"
            }
          ]
        },
        {
          "table_name": "Department_Master",
          "estimated_rows": 9,
          "fields": [
            {
              "name": "Department_ID",
              "type": "Text",
              "meaning": "ID departemen",
              "example": "DPT-04"
            },
            {
              "name": "Department_Name",
              "type": "Text",
              "meaning": "Nama",
              "example": "Housekeeping"
            },
            {
              "name": "Property_ID",
              "type": "Text",
              "meaning": "Properti",
              "example": "HTL-02"
            }
          ]
        },
        {
          "table_name": "Overtime_Records",
          "estimated_rows": 1100,
          "fields": [
            {
              "name": "Overtime_ID",
              "type": "Text",
              "meaning": "ID lembur",
              "example": "OT-0001"
            },
            {
              "name": "Employee_ID",
              "type": "Text",
              "meaning": "ID staff",
              "example": "EMP-014"
            },
            {
              "name": "Overtime_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-04-04"
            },
            {
              "name": "Overtime_Hours",
              "type": "Number",
              "meaning": "Jam lembur",
              "example": "2.5"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Approved"
            }
          ]
        }
      ],
      "relationships": [
        "Attendance.Employee_ID -> Employee_Master",
        "Overtime.Employee_ID -> Employee_Master",
        "Employee_Master.Department_ID -> Department_Master"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Leave and Off records.",
      "Pending/Rejected overtime.",
      "Inactive employees in historical data.",
      "Late_Minutes blank for Present."
    ],
    "task_requirements": [
      "Lookup employee and department.",
      "Count attendance status by department/month.",
      "Aggregate approved overtime.",
      "Identify overtime/absence patterns with headcount context."
    ],
    "excel_competencies": {
      "core": [
        "COUNTIFS",
        "SUMIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "TRIM",
        "Filter and sort"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-04",
          "module_name": "TRIM / TEXTSPLIT",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M06",
            "M07"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Attendance workbook",
      "Department summary",
      "Overtime/absence exception list",
      "HR observations"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-HR-001-V01",
        "title": "Manufacturing Shift Attendance Review",
        "fictional_profile": "Factory with rotating production shifts",
        "changed_context": "Review punctuality and overtime by line and shift.",
        "dataset_changes": "Replace hotel departments with production lines and shift groups.",
        "task_changes": "Summarize attendance and overtime by line/shift.",
        "preserved_learning_objectives": "Same attendance classification and overtime aggregation.",
        "difficulty_equivalence": "No predictive workforce model."
      },
      {
        "variation_id": "INT-HR-001-V02",
        "title": "Contact Center Attendance Review",
        "fictional_profile": "Shift-based customer support centre",
        "changed_context": "Review absence and overtime across support queues.",
        "dataset_changes": "Replace departments with support teams/queues; keep employee attendance structure.",
        "task_changes": "Compare attendance and overtime by team/month.",
        "preserved_learning_objectives": "Same formula and descriptive analysis requirements.",
        "difficulty_equivalence": "No agent performance scoring."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-OPS-001",
    "title": "Production Defect & Quality Monitoring",
    "category": "Operations & Quality",
    "difficulty": "Intermediate",
    "industry": "Food Manufacturing",
    "fictional_company": "PT Rasa Pangan Nusantara",
    "company_profile": "Packaged food plant with several production lines",
    "operating_region": "West Java",
    "data_period": "Jan-Jun 2026",
    "business_background": "Quality Supervisor wants defect rates by product, line, batch and defect type.",
    "workplace_request": "Link quality inspections to production batches; calculate defect rates using inspected units as denominator.",
    "business_problem": {
      "primary": "Production and quality records are separated, making defect patterns hard to compare.",
      "questions": [
        "Which products/lines have highest defect rates?",
        "Which defect types occur most often?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Quality_Inspections",
          "estimated_rows": 4500,
          "fields": [
            {
              "name": "Inspection_ID",
              "type": "Text",
              "meaning": "ID inspeksi",
              "example": "QC-0001"
            },
            {
              "name": "Batch_ID",
              "type": "Text",
              "meaning": "ID batch",
              "example": "BATCH-26001"
            },
            {
              "name": "Inspection_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-01-04"
            },
            {
              "name": "Defect_Code",
              "type": "Text",
              "meaning": "Kode defect",
              "example": "DF-03"
            },
            {
              "name": "Inspected_Units",
              "type": "Number",
              "meaning": "Unit diperiksa",
              "example": "500"
            },
            {
              "name": "Defective_Units",
              "type": "Number",
              "meaning": "Unit cacat",
              "example": "12"
            }
          ]
        },
        {
          "table_name": "Production_Batches",
          "estimated_rows": 1200,
          "fields": [
            {
              "name": "Batch_ID",
              "type": "Text",
              "meaning": "ID batch",
              "example": "BATCH-26001"
            },
            {
              "name": "Production_Date",
              "type": "Date",
              "meaning": "Tanggal produksi",
              "example": "2026-01-03"
            },
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "ID produk",
              "example": "FG-021"
            },
            {
              "name": "Line_ID",
              "type": "Text",
              "meaning": "Lini",
              "example": "LINE-02"
            },
            {
              "name": "Produced_Units",
              "type": "Number",
              "meaning": "Jumlah diproduksi",
              "example": "2400"
            },
            {
              "name": "Batch_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Completed"
            }
          ]
        },
        {
          "table_name": "Product_Master",
          "estimated_rows": 35,
          "fields": [
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "ID produk",
              "example": "FG-021"
            },
            {
              "name": "Product_Name",
              "type": "Text",
              "meaning": "Nama produk",
              "example": "Sambal Original 250g"
            },
            {
              "name": "Product_Category",
              "type": "Text",
              "meaning": "Kategori",
              "example": "Sauce"
            }
          ]
        },
        {
          "table_name": "Defect_Master",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Defect_Code",
              "type": "Text",
              "meaning": "Kode defect",
              "example": "DF-03"
            },
            {
              "name": "Defect_Name",
              "type": "Text",
              "meaning": "Nama defect",
              "example": "Seal Leakage"
            },
            {
              "name": "Defect_Group",
              "type": "Text",
              "meaning": "Kelompok",
              "example": "Packaging"
            }
          ]
        }
      ],
      "relationships": [
        "Inspection.Batch_ID -> Production_Batches",
        "Production_Batches.Product_ID -> Product_Master",
        "Inspection.Defect_Code -> Defect_Master"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Zero-defect records.",
      "Multiple inspection rows per batch.",
      "Recheck status.",
      "Cancelled batches excluded from completed production."
    ],
    "task_requirements": [
      "Lookup product and defect labels.",
      "Aggregate inspected and defective units.",
      "Calculate defect rate.",
      "Compare by product, line, defect and month.",
      "Identify high-rate exception areas."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "TRIM",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-04",
          "module_name": "TRIM / TEXTSPLIT",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M06",
            "M07"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Quality workbook",
      "Defect rate summary",
      "Top defect/line list",
      "Quality review notes"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-OPS-001-V01",
        "title": "Garment Production Quality Review",
        "fictional_profile": "Apparel factory",
        "changed_context": "Compare defects by product style, sewing line and defect code.",
        "dataset_changes": "Replace food batches with garment work orders/styles and defects.",
        "task_changes": "Calculate defect rate by style, line and defect type.",
        "preserved_learning_objectives": "Lookup, aggregation and rate calculation.",
        "difficulty_equivalence": "Similar inspection counts and complexity."
      },
      {
        "variation_id": "INT-OPS-001-V02",
        "title": "Packaging Line Defect Monitoring",
        "fictional_profile": "Consumer goods packaging facility",
        "changed_context": "Review label, seal and fill-volume defects.",
        "dataset_changes": "Use packaging work orders, line identifiers and revised defect master.",
        "task_changes": "Identify lines and defect groups with high rates.",
        "preserved_learning_objectives": "Same data relationships and KPIs.",
        "difficulty_equivalence": "No additional engineering diagnosis."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-LOG-001",
    "title": "Delivery Performance & Cost Monitoring",
    "category": "Logistics & Supply Chain",
    "difficulty": "Intermediate",
    "industry": "Third-Party Logistics",
    "fictional_company": "PT Lintas Kargo Nusantara",
    "company_profile": "3PL menengah dengan jaringan hub dan mitra carrier",
    "operating_region": "Sumatra dan Jawa",
    "data_period": "Jan-Jun 2026",
    "business_background": "Operations perlu membandingkan ketepatan waktu dan biaya aktual antar carrier, lane dan service level.",
    "workplace_request": "Review pengiriman enam bulan. Hitung estimasi biaya dari rate card, bandingkan biaya aktual, dan pisahkan shipment yang belum selesai.",
    "business_problem": {
      "primary": "Carrier scorecard belum menunjukkan keterkaitan antara service performance dan efisiensi biaya.",
      "questions": [
        "Carrier mana memiliki on-time rate terendah?",
        "Di wilayah mana selisih biaya terbesar?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Shipment_Orders",
          "estimated_rows": 6000,
          "fields": [
            {
              "name": "Shipment_ID",
              "type": "Text",
              "meaning": "ID shipment",
              "example": "SHP-260001"
            },
            {
              "name": "Booking_Date",
              "type": "Date",
              "meaning": "Tanggal booking",
              "example": "2026-01-03"
            },
            {
              "name": "Dispatch_Date",
              "type": "Date",
              "meaning": "Tanggal dispatch",
              "example": "2026-01-04"
            },
            {
              "name": "Promised_Date",
              "type": "Date",
              "meaning": "Target tiba",
              "example": "2026-01-07"
            },
            {
              "name": "Actual_Delivery_Date",
              "type": "Date",
              "meaning": "Tanggal aktual",
              "example": "2026-01-08"
            },
            {
              "name": "Origin_Hub_ID",
              "type": "Text",
              "meaning": "Hub asal",
              "example": "HUB-01"
            },
            {
              "name": "Destination_Hub_ID",
              "type": "Text",
              "meaning": "Hub tujuan",
              "example": "HUB-05"
            },
            {
              "name": "Carrier_ID",
              "type": "Text",
              "meaning": "Carrier",
              "example": "CAR-03"
            },
            {
              "name": "Rate_ID",
              "type": "Text",
              "meaning": "ID tarif",
              "example": "RATE-021"
            },
            {
              "name": "Service_Level",
              "type": "Text",
              "meaning": "Layanan",
              "example": "Regular"
            },
            {
              "name": "Weight_Kg",
              "type": "Number",
              "meaning": "Berat kg",
              "example": "12.5"
            },
            {
              "name": "Shipment_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Delivered"
            },
            {
              "name": "Actual_Cost",
              "type": "Currency",
              "meaning": "Biaya aktual",
              "example": "85000"
            }
          ]
        },
        {
          "table_name": "Carrier_Master",
          "estimated_rows": 15,
          "fields": [
            {
              "name": "Carrier_ID",
              "type": "Text",
              "meaning": "ID carrier",
              "example": "CAR-03"
            },
            {
              "name": "Carrier_Name",
              "type": "Text",
              "meaning": "Nama carrier",
              "example": "Trans Laju"
            },
            {
              "name": "Carrier_Type",
              "type": "Text",
              "meaning": "Tipe",
              "example": "Regional"
            }
          ]
        },
        {
          "table_name": "Hub_Master",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Hub_ID",
              "type": "Text",
              "meaning": "ID hub",
              "example": "HUB-05"
            },
            {
              "name": "Hub_Name",
              "type": "Text",
              "meaning": "Nama hub",
              "example": "Medan Timur"
            },
            {
              "name": "Region",
              "type": "Text",
              "meaning": "Wilayah",
              "example": "North Sumatra"
            }
          ]
        },
        {
          "table_name": "Rate_Card",
          "estimated_rows": 240,
          "fields": [
            {
              "name": "Rate_ID",
              "type": "Text",
              "meaning": "ID tarif",
              "example": "RATE-021"
            },
            {
              "name": "Carrier_ID",
              "type": "Text",
              "meaning": "ID carrier",
              "example": "CAR-03"
            },
            {
              "name": "Service_Level",
              "type": "Text",
              "meaning": "Layanan",
              "example": "Regular"
            },
            {
              "name": "Destination_Zone",
              "type": "Text",
              "meaning": "Zona",
              "example": "ZONE-B"
            },
            {
              "name": "Rate_Per_Kg",
              "type": "Currency",
              "meaning": "Tarif per kg",
              "example": "4500"
            },
            {
              "name": "Minimum_Charge",
              "type": "Currency",
              "meaning": "Minimum biaya",
              "example": "25000"
            }
          ]
        }
      ],
      "relationships": [
        "Shipment carrier/hub/rate IDs map to master tables.",
        "Rate card selected by Rate_ID; each shipment has one applicable card."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Open shipments with blank actual date.",
      "Minimum-charge cases.",
      "Actual cost outliers.",
      "Booking and dispatch dates differ."
    ],
    "task_requirements": [
      "Lookup carrier and hub.",
      "Calculate estimated cost and variance.",
      "Classify on-time/late for delivered shipments.",
      "Summarize by carrier, region and service.",
      "Identify review priorities."
    ],
    "excel_competencies": {
      "core": [
        "XLOOKUP/VLOOKUP",
        "SUMIFS",
        "COUNTIFS",
        "IF"
      ],
      "supporting": [
        "IFERROR",
        "Date comparison",
        "Filtering",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Delivery workbook",
      "Carrier performance summary",
      "Late/open shipment list",
      "Recommendations"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-LOG-001-V01",
        "title": "Regional Cold-Chain Delivery Review",
        "fictional_profile": "Frozen food distributor with intercity routes",
        "changed_context": "Compare service and costs for temperature-sensitive lanes.",
        "dataset_changes": "Add vehicle type and temperature class; use company-provided service rates.",
        "task_changes": "Review on-time and costs by carrier/zone.",
        "preserved_learning_objectives": "Lookup, cost calculation, status and aggregation.",
        "difficulty_equivalence": "Do not introduce food safety thresholds."
      },
      {
        "variation_id": "INT-LOG-001-V02",
        "title": "B2B Document Courier Performance",
        "fictional_profile": "Document courier for banks and professional firms",
        "changed_context": "Review timeliness and route cost.",
        "dataset_changes": "Replace weight with document class/route band and adapt rate card.",
        "task_changes": "Compare on-time and expected-vs-actual cost.",
        "preserved_learning_objectives": "Same formula and assessment burden.",
        "difficulty_equivalence": "No event-stream tracking complexity."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-CS-001",
    "title": "Customer Complaint Resolution Analysis",
    "category": "Customer Service & Experience",
    "difficulty": "Intermediate",
    "industry": "Telecommunications",
    "fictional_company": "PT Sinyal Nusantara Digital",
    "company_profile": "Regional telecom operator with mobile and home internet services",
    "operating_region": "Western Indonesia",
    "data_period": "Apr-Sep 2026",
    "business_background": "Customer Experience needs complaint volume and resolution performance by category, priority and region.",
    "workplace_request": "Analyze tickets, resolution duration and SLA breaches; separate open and reopened tickets.",
    "business_problem": {
      "primary": "Ticket categories and SLA outcomes are not summarized consistently.",
      "questions": [
        "Which complaint categories occur most?",
        "Which priority/category has high SLA breach?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Complaint_Tickets",
          "estimated_rows": 5000,
          "fields": [
            {
              "name": "Ticket_ID",
              "type": "Text",
              "meaning": "ID tiket",
              "example": "TKT-0012"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Pelanggan",
              "example": "CUS-103"
            },
            {
              "name": "Created_Date",
              "type": "DateTime",
              "meaning": "Waktu dibuat",
              "example": "2026-04-03 09:15"
            },
            {
              "name": "Resolved_Date",
              "type": "DateTime",
              "meaning": "Waktu selesai",
              "example": "2026-04-03 13:45"
            },
            {
              "name": "Issue_Category_ID",
              "type": "Text",
              "meaning": "Kategori",
              "example": "ISS-04"
            },
            {
              "name": "Service_Plan_ID",
              "type": "Text",
              "meaning": "Paket",
              "example": "PLAN-02"
            },
            {
              "name": "Priority",
              "type": "Text",
              "meaning": "Prioritas",
              "example": "High"
            },
            {
              "name": "SLA_Policy_ID",
              "type": "Text",
              "meaning": "SLA",
              "example": "SLA-03"
            },
            {
              "name": "Ticket_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Resolved"
            },
            {
              "name": "Reopened_Flag",
              "type": "Text",
              "meaning": "Reopened",
              "example": "No"
            }
          ]
        },
        {
          "table_name": "Customer_Master",
          "estimated_rows": 2200,
          "fields": [
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "ID customer",
              "example": "CUS-103"
            },
            {
              "name": "Customer_Type",
              "type": "Text",
              "meaning": "Jenis",
              "example": "Individual"
            },
            {
              "name": "Region",
              "type": "Text",
              "meaning": "Wilayah",
              "example": "Medan"
            },
            {
              "name": "Join_Date",
              "type": "Date",
              "meaning": "Tanggal join",
              "example": "2025-02-01"
            },
            {
              "name": "Customer_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            }
          ]
        },
        {
          "table_name": "Issue_Category_Master",
          "estimated_rows": 18,
          "fields": [
            {
              "name": "Issue_Category_ID",
              "type": "Text",
              "meaning": "ID kategori",
              "example": "ISS-04"
            },
            {
              "name": "Issue_Category",
              "type": "Text",
              "meaning": "Kategori",
              "example": "Billing Dispute"
            },
            {
              "name": "Issue_Group",
              "type": "Text",
              "meaning": "Kelompok",
              "example": "Billing"
            }
          ]
        },
        {
          "table_name": "SLA_Policy",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "SLA_Policy_ID",
              "type": "Text",
              "meaning": "ID SLA",
              "example": "SLA-03"
            },
            {
              "name": "Priority",
              "type": "Text",
              "meaning": "Prioritas",
              "example": "High"
            },
            {
              "name": "Service_Plan_ID",
              "type": "Text",
              "meaning": "Paket",
              "example": "PLAN-02"
            },
            {
              "name": "Target_Hours",
              "type": "Number",
              "meaning": "Jam target",
              "example": "8"
            }
          ]
        }
      ],
      "relationships": [
        "Tickets.Customer_ID -> Customer_Master",
        "Issue_Category_ID -> Issue_Category_Master",
        "SLA_Policy_ID -> SLA_Policy"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Open tickets with no resolved date.",
      "Reopened tickets.",
      "Text variations in channel labels; IDs authoritative.",
      "Customers can have multiple valid tickets."
    ],
    "task_requirements": [
      "Lookup customer and issue category.",
      "Calculate resolution hours.",
      "Classify SLA met/breached.",
      "Summarize by category, priority, region and channel.",
      "Identify volume and breach priorities."
    ],
    "excel_competencies": {
      "core": [
        "XLOOKUP/VLOOKUP",
        "COUNTIFS",
        "SUMIFS",
        "IF"
      ],
      "supporting": [
        "IFERROR",
        "Date/time handling",
        "Filtering"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Ticket workbook",
      "SLA summary",
      "Open/reopened/breached list",
      "Service recommendations"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-CS-001-V01",
        "title": "Hotel Guest Complaint Resolution",
        "fictional_profile": "Hotel group",
        "changed_context": "Review guest complaint categories, resolution time and SLA by property.",
        "dataset_changes": "Replace customers with guests, plans with room/service tiers, and telco issues with hotel complaint categories.",
        "task_changes": "Analyze volume, duration and SLA by property/category.",
        "preserved_learning_objectives": "Lookup, duration, classification and aggregation.",
        "difficulty_equivalence": "Same volume and rules."
      },
      {
        "variation_id": "INT-CS-001-V02",
        "title": "Digital Banking Service Ticket Review",
        "fictional_profile": "Digital finance service provider",
        "changed_context": "Review delayed transfer, access and verification support issues.",
        "dataset_changes": "Change customer plans and issue categories, preserve ticket/SLA structure.",
        "task_changes": "Compare ticket volume and SLA breach by issue/priority.",
        "preserved_learning_objectives": "Same competency scope.",
        "difficulty_equivalence": "No financial risk scoring."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-SAL-002",
    "title": "Distributor Incentive & Sales Return Reconciliation",
    "category": "Sales & Revenue",
    "difficulty": "Intermediate",
    "industry": "Pharmaceutical Distribution",
    "fictional_company": "PT Medika Distribusi Sejahtera",
    "company_profile": "Distributor health products to pharmacies and clinics",
    "operating_region": "North Sumatra and Aceh",
    "data_period": "Jan-Jun 2026",
    "business_background": "Sales representatives earn incentives against targets, while only approved returns reduce net sales.",
    "workplace_request": "Reconcile posted invoices, approved returns, monthly targets and incentive policy.",
    "business_problem": {
      "primary": "Incentives can be overstated if pending or rejected returns are treated as approved or multi-return invoices are double counted.",
      "questions": [
        "Who achieves target after approved returns?",
        "How much return value is approved/pending/rejected?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Sales_Transactions",
          "estimated_rows": 6500,
          "fields": [
            {
              "name": "Invoice_ID",
              "type": "Text",
              "meaning": "ID invoice",
              "example": "INV-260001"
            },
            {
              "name": "Invoice_Date",
              "type": "Date",
              "meaning": "Tanggal invoice",
              "example": "2026-01-04"
            },
            {
              "name": "Sales_Rep_ID",
              "type": "Text",
              "meaning": "Sales rep",
              "example": "REP-014"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-221"
            },
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "Product",
              "example": "MED-022"
            },
            {
              "name": "Quantity",
              "type": "Number",
              "meaning": "Qty",
              "example": "15"
            },
            {
              "name": "Gross_Amount",
              "type": "Currency",
              "meaning": "Gross value",
              "example": "750000"
            },
            {
              "name": "Discount_Amount",
              "type": "Currency",
              "meaning": "Discount",
              "example": "25000"
            },
            {
              "name": "Invoice_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Posted"
            }
          ]
        },
        {
          "table_name": "Sales_Returns",
          "estimated_rows": 550,
          "fields": [
            {
              "name": "Return_ID",
              "type": "Text",
              "meaning": "ID retur",
              "example": "RET-0042"
            },
            {
              "name": "Invoice_ID",
              "type": "Text",
              "meaning": "Invoice",
              "example": "INV-260001"
            },
            {
              "name": "Return_Date",
              "type": "Date",
              "meaning": "Tanggal",
              "example": "2026-01-12"
            },
            {
              "name": "Return_Amount",
              "type": "Currency",
              "meaning": "Nilai retur",
              "example": "100000"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Approval",
              "example": "Approved"
            },
            {
              "name": "Return_Reason",
              "type": "Text",
              "meaning": "Alasan",
              "example": "Damaged Goods"
            }
          ]
        },
        {
          "table_name": "Sales_Rep_Master",
          "estimated_rows": 35,
          "fields": [
            {
              "name": "Sales_Rep_ID",
              "type": "Text",
              "meaning": "Sales rep",
              "example": "REP-014"
            },
            {
              "name": "Sales_Rep_Name",
              "type": "Text",
              "meaning": "Nama fiktif",
              "example": "Dina Putri"
            },
            {
              "name": "Territory",
              "type": "Text",
              "meaning": "Wilayah",
              "example": "Medan"
            },
            {
              "name": "Rep_Level",
              "type": "Text",
              "meaning": "Level",
              "example": "Senior"
            }
          ]
        },
        {
          "table_name": "Monthly_Targets",
          "estimated_rows": 210,
          "fields": [
            {
              "name": "Target_ID",
              "type": "Text",
              "meaning": "ID target",
              "example": "TGT-014-01"
            },
            {
              "name": "Sales_Rep_ID",
              "type": "Text",
              "meaning": "Sales rep",
              "example": "REP-014"
            },
            {
              "name": "Target_Month",
              "type": "Date",
              "meaning": "Bulan",
              "example": "2026-01-01"
            },
            {
              "name": "Sales_Target",
              "type": "Currency",
              "meaning": "Target",
              "example": "120000000"
            }
          ]
        },
        {
          "table_name": "Incentive_Policy",
          "estimated_rows": 3,
          "fields": [
            {
              "name": "Rep_Level",
              "type": "Text",
              "meaning": "Level",
              "example": "Senior"
            },
            {
              "name": "Base_Rate",
              "type": "Percentage",
              "meaning": "Rate dasar",
              "example": "0.015"
            },
            {
              "name": "Target_Bonus",
              "type": "Currency",
              "meaning": "Bonus target",
              "example": "500000"
            }
          ]
        }
      ],
      "relationships": [
        "Returns.Invoice_ID -> Sales_Transactions.Invoice_ID",
        "Transactions.Sales_Rep_ID -> Sales_Rep_Master",
        "Targets unique per rep-month",
        "Rep_Level -> Incentive_Policy"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Pending/rejected returns.",
      "Multiple return rows per invoice.",
      "Cancelled invoices.",
      "Some reps have no returns."
    ],
    "task_requirements": [
      "Separate Posted and Cancelled invoices.",
      "Aggregate approved returns per invoice.",
      "Calculate net sales by rep-month.",
      "Compare with monthly target.",
      "Lookup rep level/policy and calculate incentive.",
      "Report return approval statuses separately."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "Date grouping",
        "Absolute references"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Reconciliation workbook",
      "Monthly net sales/target",
      "Incentive calculation",
      "Return exception report"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-SAL-002-V01",
        "title": "FMCG Sales Commission Reconciliation",
        "fictional_profile": "Consumer goods distributor",
        "changed_context": "Commission basis must account for approved damage/expiry returns.",
        "dataset_changes": "Change products, customer types and return reason taxonomy; keep return approval and rep-level policy.",
        "task_changes": "Reconcile net sales and commission by rep/month.",
        "preserved_learning_objectives": "Same return and incentive logic.",
        "difficulty_equivalence": "Similar return ratios and table grain."
      },
      {
        "variation_id": "INT-SAL-002-V02",
        "title": "B2B Equipment Distributor Incentive Review",
        "fictional_profile": "Industrial equipment distributor",
        "changed_context": "Commission tied to sales after accepted returns.",
        "dataset_changes": "Replace pharmaceutical SKUs with equipment and corporate accounts; retain target and incentive tables.",
        "task_changes": "Calculate net sales and incentive by rep/territory.",
        "preserved_learning_objectives": "Same formula competencies.",
        "difficulty_equivalence": "No contract revenue recognition."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-INV-002",
    "title": "Supplier Purchase Order Monitoring",
    "category": "Inventory & Procurement",
    "difficulty": "Intermediate",
    "industry": "Restaurant Chain",
    "fictional_company": "PT Dapur Rasa Bersama",
    "company_profile": "Restaurant group with 18 outlets and central kitchen",
    "operating_region": "Medan, Binjai and nearby areas",
    "data_period": "Apr-Sep 2026",
    "business_background": "Procurement needs to monitor supplier fulfillment because orders arrive partially and some goods are rejected.",
    "workplace_request": "Compare ordered, received, accepted and rejected quantity; identify open and late PO lines.",
    "business_problem": {
      "primary": "Supplier fulfillment and quality acceptance are not monitored at PO-line level.",
      "questions": [
        "Which suppliers have late/short fulfillment?",
        "What quantity has been accepted versus ordered?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "PO_Lines",
          "estimated_rows": 4500,
          "fields": [
            {
              "name": "PO_Line_ID",
              "type": "Text",
              "meaning": "PO line ID",
              "example": "POL-0001"
            },
            {
              "name": "PO_ID",
              "type": "Text",
              "meaning": "PO number",
              "example": "PO-260001"
            },
            {
              "name": "PO_Date",
              "type": "Date",
              "meaning": "PO date",
              "example": "2026-04-03"
            },
            {
              "name": "Supplier_ID",
              "type": "Text",
              "meaning": "Supplier",
              "example": "SUP-012"
            },
            {
              "name": "Material_ID",
              "type": "Text",
              "meaning": "Material",
              "example": "MAT-038"
            },
            {
              "name": "Outlet_ID",
              "type": "Text",
              "meaning": "Outlet",
              "example": "OUT-04"
            },
            {
              "name": "Ordered_Qty",
              "type": "Number",
              "meaning": "Qty ordered",
              "example": "100"
            },
            {
              "name": "Unit_Cost",
              "type": "Currency",
              "meaning": "Unit cost",
              "example": "25000"
            },
            {
              "name": "Expected_Date",
              "type": "Date",
              "meaning": "Expected date",
              "example": "2026-04-07"
            },
            {
              "name": "PO_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Open"
            }
          ]
        },
        {
          "table_name": "Goods_Receipts",
          "estimated_rows": 5200,
          "fields": [
            {
              "name": "Receipt_ID",
              "type": "Text",
              "meaning": "Receipt ID",
              "example": "GR-0001"
            },
            {
              "name": "PO_Line_ID",
              "type": "Text",
              "meaning": "PO line",
              "example": "POL-0001"
            },
            {
              "name": "Receipt_Date",
              "type": "Date",
              "meaning": "Receipt date",
              "example": "2026-04-06"
            },
            {
              "name": "Received_Qty",
              "type": "Number",
              "meaning": "Qty received",
              "example": "60"
            },
            {
              "name": "Accepted_Qty",
              "type": "Number",
              "meaning": "Qty accepted",
              "example": "58"
            },
            {
              "name": "Rejected_Qty",
              "type": "Number",
              "meaning": "Qty rejected",
              "example": "2"
            }
          ]
        },
        {
          "table_name": "Supplier_Master",
          "estimated_rows": 45,
          "fields": [
            {
              "name": "Supplier_ID",
              "type": "Text",
              "meaning": "Supplier ID",
              "example": "SUP-012"
            },
            {
              "name": "Supplier_Name",
              "type": "Text",
              "meaning": "Supplier name",
              "example": "Segar Makmur"
            },
            {
              "name": "Supplier_Type",
              "type": "Text",
              "meaning": "Supplier type",
              "example": "Fresh Produce"
            },
            {
              "name": "Supplier_Region",
              "type": "Text",
              "meaning": "Region",
              "example": "Deli Serdang"
            }
          ]
        },
        {
          "table_name": "Material_Master",
          "estimated_rows": 130,
          "fields": [
            {
              "name": "Material_ID",
              "type": "Text",
              "meaning": "Material ID",
              "example": "MAT-038"
            },
            {
              "name": "Material_Name",
              "type": "Text",
              "meaning": "Material",
              "example": "Chicken Breast"
            },
            {
              "name": "Material_Category",
              "type": "Text",
              "meaning": "Category",
              "example": "Protein"
            },
            {
              "name": "Unit_of_Measure",
              "type": "Text",
              "meaning": "Unit",
              "example": "Kg"
            },
            {
              "name": "Storage_Type",
              "type": "Text",
              "meaning": "Storage",
              "example": "Chilled"
            }
          ]
        }
      ],
      "relationships": [
        "Receipts.PO_Line_ID -> PO_Lines",
        "PO_Lines.Supplier_ID -> Supplier_Master",
        "PO_Lines.Material_ID -> Material_Master"
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Partial receipts.",
      "Accepted less than received.",
      "PO without receipt.",
      "Cancelled POs."
    ],
    "task_requirements": [
      "Lookup supplier/material labels.",
      "Aggregate received and accepted per PO line.",
      "Calculate outstanding and accepted shortfall.",
      "Classify fulfillment and lateness.",
      "Summarize supplier performance."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "Date comparisons",
        "Filtering"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "PO monitoring workbook",
      "Supplier summary",
      "Late/open/short accepted list",
      "Procurement recommendations"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-INV-002-V01",
        "title": "Hotel Purchasing Fulfillment Review",
        "fictional_profile": "Hotel chain procuring food, linen and amenities",
        "changed_context": "Assess supplier fulfillment by hotel property.",
        "dataset_changes": "Change outlet to property and material categories to hotel supplies; preserve partial receipts.",
        "task_changes": "Review ordered/received/accepted by supplier/property.",
        "preserved_learning_objectives": "PO matching and fulfillment status.",
        "difficulty_equivalence": "Similar PO counts and partial-receipt profile."
      },
      {
        "variation_id": "INT-INV-002-V02",
        "title": "Manufacturing Spare-Part Procurement",
        "fictional_profile": "Manufacturer sourcing maintenance parts",
        "changed_context": "Monitor late deliveries and rejected parts.",
        "dataset_changes": "Change material and receiving location; retain PO/receipt structure.",
        "task_changes": "Identify shortages and supplier follow-up queue.",
        "preserved_learning_objectives": "Same formula logic.",
        "difficulty_equivalence": "No inventory forecasting added."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-FIN-002",
    "title": "Branch Expense Variance Analysis",
    "category": "Finance & Budget",
    "difficulty": "Intermediate",
    "industry": "Microfinance",
    "fictional_company": "PT Dana Mitra Mikro",
    "company_profile": "Microfinance institution with 12 branches",
    "operating_region": "North Sumatra",
    "data_period": "Jan-Jun 2026",
    "business_background": "Regional Finance needs actual operating expenses by branch/category compared with monthly allocation, while pending and rejected costs remain separate.",
    "workplace_request": "Aggregate approved costs and compare with budget at branch-category-month grain.",
    "business_problem": {
      "primary": "Expense variance reporting is inconsistent because approvals and budgets are not clearly separated.",
      "questions": [
        "Which branches/categories have largest variance?",
        "How much pending expense remains?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Expense_Transactions",
          "estimated_rows": 5000,
          "fields": [
            {
              "name": "Expense_ID",
              "type": "Text",
              "meaning": "Expense ID",
              "example": "EXP-0001"
            },
            {
              "name": "Transaction_Date",
              "type": "Date",
              "meaning": "Date",
              "example": "2026-01-05"
            },
            {
              "name": "Branch_ID",
              "type": "Text",
              "meaning": "Branch",
              "example": "BR-03"
            },
            {
              "name": "Category_ID",
              "type": "Text",
              "meaning": "Category",
              "example": "CAT-08"
            },
            {
              "name": "Amount",
              "type": "Currency",
              "meaning": "Amount",
              "example": "1250000"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Approval",
              "example": "Approved"
            },
            {
              "name": "Payment_Status",
              "type": "Text",
              "meaning": "Payment",
              "example": "Paid"
            }
          ]
        },
        {
          "table_name": "Branch_Master",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Branch_ID",
              "type": "Text",
              "meaning": "Branch ID",
              "example": "BR-03"
            },
            {
              "name": "Branch_Name",
              "type": "Text",
              "meaning": "Branch name",
              "example": "Binjai"
            },
            {
              "name": "Region",
              "type": "Text",
              "meaning": "Region",
              "example": "North Sumatra"
            }
          ]
        },
        {
          "table_name": "Expense_Category",
          "estimated_rows": 16,
          "fields": [
            {
              "name": "Category_ID",
              "type": "Text",
              "meaning": "Category ID",
              "example": "CAT-08"
            },
            {
              "name": "Category_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Utilities"
            },
            {
              "name": "Expense_Group",
              "type": "Text",
              "meaning": "Group",
              "example": "Facility"
            }
          ]
        },
        {
          "table_name": "Budget_Allocation",
          "estimated_rows": 1080,
          "fields": [
            {
              "name": "Budget_ID",
              "type": "Text",
              "meaning": "Budget ID",
              "example": "BUD-03-08-01"
            },
            {
              "name": "Branch_ID",
              "type": "Text",
              "meaning": "Branch",
              "example": "BR-03"
            },
            {
              "name": "Category_ID",
              "type": "Text",
              "meaning": "Category",
              "example": "CAT-08"
            },
            {
              "name": "Budget_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Budget_Amount",
              "type": "Currency",
              "meaning": "Budget",
              "example": "8000000"
            }
          ]
        }
      ],
      "relationships": [
        "Expense branch/category IDs map to masters. Budget unique by branch-category-month."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Pending and Rejected transactions.",
      "No transactions does not mean no budget.",
      "Late-month transactions retain month.",
      "Unusually high amounts require review, not deletion."
    ],
    "task_requirements": [
      "Lookup branch/category.",
      "Aggregate approved expenses by branch/category/month.",
      "Show pending/rejected separately.",
      "Join budget and calculate variance.",
      "Identify top three deviations."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "Date criteria",
        "Filtering",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Branch expense workbook",
      "Variance summary",
      "Pending/rejected list",
      "Finance memo"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-FIN-002-V01",
        "title": "Hotel Department Expense Review",
        "fictional_profile": "Hotel group with housekeeping and maintenance teams",
        "changed_context": "Compare actual vs budget by property/department.",
        "dataset_changes": "Replace branch with property, categories with hotel operating departments; retain approval states.",
        "task_changes": "Analyze property-category-month variance.",
        "preserved_learning_objectives": "Lookup, aggregation and variance.",
        "difficulty_equivalence": "Equivalent allocation grain."
      },
      {
        "variation_id": "INT-FIN-002-V02",
        "title": "Training Center Operating Budget Review",
        "fictional_profile": "Training company with multiple learning centers",
        "changed_context": "Monitor venue, instructor, travel and admin expense.",
        "dataset_changes": "Replace branches with training centers and cost categories.",
        "task_changes": "Review variance and pending spend by center.",
        "preserved_learning_objectives": "Same objectives and complexity.",
        "difficulty_equivalence": "No cost-allocation model added."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "INT-MKT-002",
    "title": "Customer Segmentation & Retention Review",
    "category": "Marketing & Customer Analytics",
    "difficulty": "Intermediate",
    "industry": "Subscription Software",
    "fictional_company": "PT Awan Kerja Teknologi",
    "company_profile": "SaaS provider for SME administration and payroll",
    "operating_region": "Indonesia",
    "data_period": "Jan-Sep 2026",
    "business_background": "Marketing wants a usable segmentation combining subscription package, acquisition channel, usage and renewal status.",
    "workplace_request": "Aggregate usage over the last three months, classify engagement by fixed bands, and separate renewed, not renewed and not-yet-due customers.",
    "business_problem": {
      "primary": "No consistent customer segmentation links usage and renewal status.",
      "questions": [
        "Which plan/channel segments show weaker renewal?",
        "Which low-engagement segments need outreach?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Customer_Accounts",
          "estimated_rows": 2600,
          "fields": [
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer ID",
              "example": "CUS-0001"
            },
            {
              "name": "Company_Name",
              "type": "Text",
              "meaning": "Fictional company",
              "example": "Mitra Jaya"
            },
            {
              "name": "Signup_Date",
              "type": "Date",
              "meaning": "Signup",
              "example": "2025-02-10"
            },
            {
              "name": "Plan_ID",
              "type": "Text",
              "meaning": "Plan",
              "example": "PLAN-02"
            },
            {
              "name": "Acquisition_Channel_ID",
              "type": "Text",
              "meaning": "Channel",
              "example": "CH-03"
            },
            {
              "name": "Company_Size",
              "type": "Text",
              "meaning": "Size",
              "example": "Small"
            },
            {
              "name": "Account_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            },
            {
              "name": "Last_Active_Date",
              "type": "Date",
              "meaning": "Last active",
              "example": "2026-09-18"
            }
          ]
        },
        {
          "table_name": "Monthly_Usage",
          "estimated_rows": 7800,
          "fields": [
            {
              "name": "Usage_Record_ID",
              "type": "Text",
              "meaning": "Usage ID",
              "example": "USE-0001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-0001"
            },
            {
              "name": "Usage_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-09-01"
            },
            {
              "name": "Login_Count",
              "type": "Number",
              "meaning": "Logins",
              "example": "22"
            },
            {
              "name": "Payroll_Processes",
              "type": "Number",
              "meaning": "Payroll processes",
              "example": "4"
            },
            {
              "name": "Active_Users",
              "type": "Number",
              "meaning": "Active users",
              "example": "8"
            }
          ]
        },
        {
          "table_name": "Renewal_Records",
          "estimated_rows": 2600,
          "fields": [
            {
              "name": "Renewal_ID",
              "type": "Text",
              "meaning": "Renewal ID",
              "example": "REN-0001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-0001"
            },
            {
              "name": "Renewal_Due_Date",
              "type": "Date",
              "meaning": "Due date",
              "example": "2026-09-30"
            },
            {
              "name": "Renewal_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Renewed"
            },
            {
              "name": "Renewal_Amount",
              "type": "Currency",
              "meaning": "Amount",
              "example": "3600000"
            }
          ]
        },
        {
          "table_name": "Plan_Master",
          "estimated_rows": 4,
          "fields": [
            {
              "name": "Plan_ID",
              "type": "Text",
              "meaning": "Plan ID",
              "example": "PLAN-02"
            },
            {
              "name": "Plan_Name",
              "type": "Text",
              "meaning": "Plan name",
              "example": "Growth"
            },
            {
              "name": "Monthly_Fee",
              "type": "Currency",
              "meaning": "Monthly fee",
              "example": "300000"
            },
            {
              "name": "Plan_Tier",
              "type": "Text",
              "meaning": "Tier",
              "example": "Mid-Market"
            }
          ]
        },
        {
          "table_name": "Channel_Master",
          "estimated_rows": 6,
          "fields": [
            {
              "name": "Acquisition_Channel_ID",
              "type": "Text",
              "meaning": "Channel ID",
              "example": "CH-03"
            },
            {
              "name": "Channel_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Partner Referral"
            },
            {
              "name": "Channel_Group",
              "type": "Text",
              "meaning": "Group",
              "example": "Partner"
            }
          ]
        }
      ],
      "relationships": [
        "Usage and renewal Customer_ID -> Customer_Accounts. Plan_ID -> Plan_Master. Channel_ID -> Channel_Master."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Zero usage may be valid.",
      "Active accounts may have low usage.",
      "Some renewal due dates after analysis cut-off.",
      "Activity date before signup is anomaly."
    ],
    "task_requirements": [
      "Lookup plan/channel.",
      "Aggregate usage per customer.",
      "Classify engagement.",
      "Segment by plan/channel/company size.",
      "Separate renewed/not renewed/not-yet-due.",
      "Recommend retention focus."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "COUNTIFS",
        "IF",
        "XLOOKUP/VLOOKUP"
      ],
      "supporting": [
        "IFERROR",
        "IFS",
        "Date handling",
        "Filtering"
      ],
      "optional_or_alternative": [
        "PivotTable"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Customer segmentation workbook",
      "Engagement/renewal summary",
      "Retention priority list",
      "Marketing recommendation"
    ],
    "variation_recipes": [
      {
        "variation_id": "INT-MKT-002-V01",
        "title": "Online Learning Subscription Retention",
        "fictional_profile": "Online learning platform for individual and institutional learners",
        "changed_context": "Identify usage groups needing retention outreach.",
        "dataset_changes": "Change usage metrics to course starts, completions and active learners; plans to access types.",
        "task_changes": "Segment and compare renewal by acquisition source.",
        "preserved_learning_objectives": "Same aggregation and renewal status objectives.",
        "difficulty_equivalence": "No prediction model."
      },
      {
        "variation_id": "INT-MKT-002-V02",
        "title": "SME Digital Accounting Customer Review",
        "fictional_profile": "Accounting SaaS for SMEs",
        "changed_context": "Identify low-engagement business accounts.",
        "dataset_changes": "Usage measures become transactions processed and active users; same customer-plan-renewal links.",
        "task_changes": "Identify low-engagement segments and compare renewal.",
        "preserved_learning_objectives": "Same competency and segmentation scope.",
        "difficulty_equivalence": "No CLV/churn forecasting."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-SAL-001",
    "title": "Product and Channel Profitability Investigation",
    "category": "Sales & Revenue",
    "difficulty": "Advanced",
    "industry": "Consumer Goods",
    "fictional_company": "PT Cakra Konsumen Indonesia",
    "company_profile": "FMCG manufacturer/distributor across general trade, modern trade, e-commerce and institutional channels",
    "operating_region": "Indonesia",
    "data_period": "Jan-Dec 2026",
    "business_background": "Sales Finance sees revenue growth without consistent contribution-margin growth. It needs margin by SKU, channel, region and segment after discounts, returns, COGS and trade spend.",
    "workplace_request": "Reconcile revenue, discount, approved returns, cost of goods and allocated channel spend. Identify high-revenue/low-contribution combinations.",
    "business_problem": {
      "primary": "Revenue reports omit the combined effect of discounts, returns, unit costs and channel support expenses.",
      "questions": [
        "Which product-channel combinations have strongest and weakest contribution?",
        "Are discount levels aligned with volume and margin?",
        "Which channels generate revenue without sufficient contribution?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Sales_Fact",
          "estimated_rows": 18000,
          "fields": [
            {
              "name": "Sales_Line_ID",
              "type": "Text",
              "meaning": "Sales line",
              "example": "SL-000001"
            },
            {
              "name": "Invoice_Date",
              "type": "Date",
              "meaning": "Invoice date",
              "example": "2026-01-04"
            },
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "SKU-014"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-112"
            },
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "Channel",
              "example": "CH-03"
            },
            {
              "name": "Units",
              "type": "Number",
              "meaning": "Units sold",
              "example": "240"
            },
            {
              "name": "Gross_Sales",
              "type": "Currency",
              "meaning": "Gross sales",
              "example": "18000000"
            },
            {
              "name": "Discount_Amount",
              "type": "Currency",
              "meaning": "Discount",
              "example": "900000"
            },
            {
              "name": "Return_Amount",
              "type": "Currency",
              "meaning": "Approved returns",
              "example": "250000"
            }
          ]
        },
        {
          "table_name": "Product_Master",
          "estimated_rows": 240,
          "fields": [
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "SKU-014"
            },
            {
              "name": "Product_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Cereal 500g"
            },
            {
              "name": "Category",
              "type": "Text",
              "meaning": "Category",
              "example": "Breakfast"
            },
            {
              "name": "Standard_Cost",
              "type": "Currency",
              "meaning": "Unit cost",
              "example": "42000"
            }
          ]
        },
        {
          "table_name": "Customer_Master",
          "estimated_rows": 1400,
          "fields": [
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer ID",
              "example": "CUS-112"
            },
            {
              "name": "Customer_Segment",
              "type": "Text",
              "meaning": "Segment",
              "example": "Modern Trade"
            },
            {
              "name": "Region_ID",
              "type": "Text",
              "meaning": "Region",
              "example": "REG-02"
            }
          ]
        },
        {
          "table_name": "Channel_Master",
          "estimated_rows": 8,
          "fields": [
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "Channel ID",
              "example": "CH-03"
            },
            {
              "name": "Channel_Name",
              "type": "Text",
              "meaning": "Channel",
              "example": "E-commerce"
            },
            {
              "name": "Trade_Spend_Rate",
              "type": "Percentage",
              "meaning": "Spend rate",
              "example": "0.025"
            }
          ]
        },
        {
          "table_name": "Trade_Spend",
          "estimated_rows": 900,
          "fields": [
            {
              "name": "Spend_ID",
              "type": "Text",
              "meaning": "Spend ID",
              "example": "TS-001"
            },
            {
              "name": "Period_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "Channel",
              "example": "CH-03"
            },
            {
              "name": "Product_Category",
              "type": "Text",
              "meaning": "Category",
              "example": "Breakfast"
            },
            {
              "name": "Spend_Amount",
              "type": "Currency",
              "meaning": "Trade spend",
              "example": "12500000"
            }
          ]
        }
      ],
      "relationships": [
        "Sales_Fact IDs link to Product, Customer and Channel masters. Trade spend matches month + channel + product category."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Some rows have no return/discount.",
      "Some trade spend rows lack matching sales.",
      "Invoices may have multiple product lines.",
      "Legacy text labels; IDs remain authoritative."
    ],
    "task_requirements": [
      "Lookup master data.",
      "Calculate net revenue and COGS.",
      "Allocate trade spend at stated grain.",
      "Calculate contribution and margin by product/channel/region.",
      "Compare volume, discounts and margin.",
      "Create a decision-ready exception analysis."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "IF/IFS",
        "XLOOKUP",
        "INDEX/MATCH for 2-way mapping",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT where appropriate",
        "TRIM",
        "Composite keys"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for exception queues"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-04",
          "module_name": "TRIM / TEXTSPLIT",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M06",
            "M07"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Profitability workbook",
      "PivotTable with slicers",
      "Contribution bridge",
      "Executive findings/recommendations"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-SAL-001-V01",
        "title": "Regional Beverage Portfolio Profitability",
        "fictional_profile": "Beverage manufacturer with distributor, convenience and horeca channels",
        "changed_context": "Management needs contribution by pack size and channel rebate.",
        "dataset_changes": "Change product taxonomy to beverage/pack size; spend becomes channel rebate by category.",
        "task_changes": "Compare net sales, COGS, rebate and contribution.",
        "preserved_learning_objectives": "Multi-table profitability and slicer analysis.",
        "difficulty_equivalence": "Same number of dimensions and margin logic."
      },
      {
        "variation_id": "ADV-SAL-001-V02",
        "title": "Home-Care Brand Channel Economics",
        "fictional_profile": "Home-care consumer goods brand across marketplace and distributors",
        "changed_context": "Review channel profitability beyond gross revenue.",
        "dataset_changes": "Replace products/channels and promotion cost fields; preserve grain and cost structure.",
        "task_changes": "Find high-revenue/low-margin product-channel combinations.",
        "preserved_learning_objectives": "Same objectives and formula burden.",
        "difficulty_equivalence": "No elasticity or forecasting model."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-INV-001",
    "title": "Multi-Warehouse Stock Optimization",
    "category": "Inventory & Procurement",
    "difficulty": "Advanced",
    "industry": "Industrial Equipment",
    "fictional_company": "PT Prima Teknik Industri",
    "company_profile": "Industrial equipment distributor with 4 warehouses and multi-category SKUs",
    "operating_region": "Indonesia",
    "data_period": "Jul-Dec 2026",
    "business_background": "Inventory Manager needs a clear view of on-hand, reserved, inbound and available stock because demand and supplier lead times vary by SKU/location.",
    "workplace_request": "Calculate stock position by SKU-location, compare with policy and lead-time coverage, and build a replenishment priority queue.",
    "business_problem": {
      "primary": "Current report treats stock as a single balance and hides reserved and inbound quantities.",
      "questions": [
        "Which SKU-locations are below reorder/safety thresholds?",
        "Which have low days of cover versus lead time?",
        "What replenishment quantity is indicated?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Stock_Movements",
          "estimated_rows": 15000,
          "fields": [
            {
              "name": "Movement_ID",
              "type": "Text",
              "meaning": "Movement ID",
              "example": "MOV-001"
            },
            {
              "name": "Movement_Date",
              "type": "Date",
              "meaning": "Date",
              "example": "2026-07-01"
            },
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "PT-104"
            },
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "Warehouse",
              "example": "WH-02"
            },
            {
              "name": "Quantity_Signed",
              "type": "Number",
              "meaning": "Signed quantity",
              "example": "120"
            },
            {
              "name": "Movement_Type",
              "type": "Text",
              "meaning": "Type",
              "example": "Receipt"
            },
            {
              "name": "Posting_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Posted"
            }
          ]
        },
        {
          "table_name": "Demand_Reservations",
          "estimated_rows": 4200,
          "fields": [
            {
              "name": "Reservation_ID",
              "type": "Text",
              "meaning": "Reservation ID",
              "example": "RES-001"
            },
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "PT-104"
            },
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "Warehouse",
              "example": "WH-02"
            },
            {
              "name": "Reserved_Qty",
              "type": "Number",
              "meaning": "Reserved quantity",
              "example": "25"
            },
            {
              "name": "Reservation_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Open"
            }
          ]
        },
        {
          "table_name": "Inbound_PO",
          "estimated_rows": 1800,
          "fields": [
            {
              "name": "PO_Line_ID",
              "type": "Text",
              "meaning": "PO line",
              "example": "POL-001"
            },
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "PT-104"
            },
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "Destination warehouse",
              "example": "WH-02"
            },
            {
              "name": "Open_Qty",
              "type": "Number",
              "meaning": "Open quantity",
              "example": "60"
            },
            {
              "name": "Expected_Receipt_Date",
              "type": "Date",
              "meaning": "Expected receipt",
              "example": "2026-07-12"
            },
            {
              "name": "PO_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Open"
            }
          ]
        },
        {
          "table_name": "SKU_Warehouse_Policy",
          "estimated_rows": 560,
          "fields": [
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "PT-104"
            },
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "Warehouse",
              "example": "WH-02"
            },
            {
              "name": "Opening_Stock",
              "type": "Number",
              "meaning": "Opening stock",
              "example": "180"
            },
            {
              "name": "Safety_Stock",
              "type": "Number",
              "meaning": "Safety stock",
              "example": "30"
            },
            {
              "name": "Reorder_Point",
              "type": "Number",
              "meaning": "ROP",
              "example": "70"
            },
            {
              "name": "Target_Stock",
              "type": "Number",
              "meaning": "Target",
              "example": "220"
            },
            {
              "name": "Lead_Time_Days",
              "type": "Number",
              "meaning": "Lead time",
              "example": "18"
            },
            {
              "name": "Avg_Daily_Demand",
              "type": "Number",
              "meaning": "Average daily demand",
              "example": "4.5"
            }
          ]
        },
        {
          "table_name": "SKU_Master",
          "estimated_rows": 140,
          "fields": [
            {
              "name": "SKU_ID",
              "type": "Text",
              "meaning": "SKU",
              "example": "PT-104"
            },
            {
              "name": "SKU_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Hydraulic Pump"
            },
            {
              "name": "Criticality",
              "type": "Text",
              "meaning": "Class",
              "example": "A"
            },
            {
              "name": "Unit_Cost",
              "type": "Currency",
              "meaning": "Unit cost",
              "example": "4500000"
            }
          ]
        },
        {
          "table_name": "Warehouse_Master",
          "estimated_rows": 4,
          "fields": [
            {
              "name": "Warehouse_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "WH-02"
            },
            {
              "name": "Warehouse_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Surabaya DC"
            },
            {
              "name": "Region",
              "type": "Text",
              "meaning": "Region",
              "example": "East Java"
            }
          ]
        }
      ],
      "relationships": [
        "Movement, reservation and inbound PO keys map by SKU + warehouse. Policy unique by SKU + warehouse. IDs map to SKU and Warehouse masters."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Cancelled movements.",
      "Closed reservations.",
      "Blank ETA on some inbound lines.",
      "Missing SKU-location policy.",
      "Legitimate negative adjustments."
    ],
    "task_requirements": [
      "Calculate on-hand, reserved, available and projected stock.",
      "Lookup policy/product/warehouse.",
      "Calculate days of cover and lead-time coverage.",
      "Classify below safety stock, below ROP and adequate.",
      "Calculate replenishment to target.",
      "Rank exceptions by shortfall and lead time."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "Nested IF/IFS",
        "XLOOKUP",
        "INDEX/MATCH 2-way or composite lookup",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Composite keys",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for exception queues"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Stock optimization workbook",
      "Replenishment queue",
      "Coverage analysis",
      "Warehouse/SKU pivot and recommendation"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-INV-001-V01",
        "title": "Multi-Depot Spare Parts Coverage",
        "fictional_profile": "Heavy equipment service network with service depots",
        "changed_context": "Maintain critical parts for field service commitments.",
        "dataset_changes": "Replace industrial SKUs with service parts; add criticality and depot-specific demand.",
        "task_changes": "Calculate availability, cover and replenishment by depot.",
        "preserved_learning_objectives": "Same on-hand/available/inbound/policy workflow.",
        "difficulty_equivalence": "Same SKU-location scale."
      },
      {
        "variation_id": "ADV-INV-001-V02",
        "title": "Cold Storage Inventory Replenishment",
        "fictional_profile": "Cold-chain distributor with perishable inventory",
        "changed_context": "Maintain stock coverage while highlighting near-expiry lots.",
        "dataset_changes": "Add batch and remaining shelf-life fields as supplemental context.",
        "task_changes": "Calculate stock positions and separately flag expiry exposure.",
        "preserved_learning_objectives": "Core stock policy calculations unchanged.",
        "difficulty_equivalence": "Expiry is context, not a new forecast competency."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-FIN-001",
    "title": "Rolling Budget Forecast & Scenario Analysis",
    "category": "Finance & Budget",
    "difficulty": "Advanced",
    "industry": "Renewable Energy Services",
    "fictional_company": "PT Surya Daya Layanan",
    "company_profile": "Renewable energy O&M service provider with multiple projects and cost centers",
    "operating_region": "Indonesia",
    "data_period": "FY2026 actual + Oct-Dec forecast",
    "business_background": "Management needs year-end cost visibility and wants to compare baseline, cost-pressure and efficiency scenarios using documented assumptions.",
    "workplace_request": "Separate approved actual-to-date from remaining forecast and apply selectable scenario assumptions to remaining months.",
    "business_problem": {
      "primary": "The current report blends actual and plan without showing the assumptions behind forecast movement.",
      "questions": [
        "Which cost centers/projects may exceed budget?",
        "How do scenario assumptions change year-end forecast?",
        "Which categories create the largest budget gap?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Actual_Transactions",
          "estimated_rows": 7200,
          "fields": [
            {
              "name": "Transaction_ID",
              "type": "Text",
              "meaning": "Transaction ID",
              "example": "ACT-0001"
            },
            {
              "name": "Posting_Date",
              "type": "Date",
              "meaning": "Posting date",
              "example": "2026-01-05"
            },
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-014"
            },
            {
              "name": "Cost_Center_ID",
              "type": "Text",
              "meaning": "Cost center",
              "example": "CC-03"
            },
            {
              "name": "Cost_Category_ID",
              "type": "Text",
              "meaning": "Category",
              "example": "CST-05"
            },
            {
              "name": "Amount",
              "type": "Currency",
              "meaning": "Amount",
              "example": "12500000"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Approval",
              "example": "Approved"
            }
          ]
        },
        {
          "table_name": "Annual_Budget",
          "estimated_rows": 480,
          "fields": [
            {
              "name": "Budget_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "BUD-001"
            },
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-014"
            },
            {
              "name": "Cost_Center_ID",
              "type": "Text",
              "meaning": "Cost center",
              "example": "CC-03"
            },
            {
              "name": "Cost_Category_ID",
              "type": "Text",
              "meaning": "Category",
              "example": "CST-05"
            },
            {
              "name": "Budget_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Budget_Amount",
              "type": "Currency",
              "meaning": "Budget",
              "example": "42000000"
            }
          ]
        },
        {
          "table_name": "Forecast_Assumptions",
          "estimated_rows": 180,
          "fields": [
            {
              "name": "Assumption_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "ASM-001"
            },
            {
              "name": "Cost_Category_ID",
              "type": "Text",
              "meaning": "Category",
              "example": "CST-05"
            },
            {
              "name": "Scenario_ID",
              "type": "Text",
              "meaning": "Scenario",
              "example": "BASE"
            },
            {
              "name": "Monthly_Change_Pct",
              "type": "Percentage",
              "meaning": "Monthly change",
              "example": "0.02"
            },
            {
              "name": "Effective_From",
              "type": "Date",
              "meaning": "Effective date",
              "example": "2026-10-01"
            }
          ]
        },
        {
          "table_name": "Project_Master",
          "estimated_rows": 40,
          "fields": [
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project ID",
              "example": "PRJ-014"
            },
            {
              "name": "Project_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Solar O&M North"
            },
            {
              "name": "Region",
              "type": "Text",
              "meaning": "Region",
              "example": "North Sumatra"
            },
            {
              "name": "Project_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            }
          ]
        },
        {
          "table_name": "Cost_Category_Master",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Cost_Category_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "CST-05"
            },
            {
              "name": "Category_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Maintenance Parts"
            },
            {
              "name": "Cost_Behavior",
              "type": "Text",
              "meaning": "Behavior",
              "example": "Variable"
            }
          ]
        }
      ],
      "relationships": [
        "Actual transactions map to project/cost center/category. Budget grain = project + center + category + month. Assumption grain = category + scenario + effective period."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Pending transactions shown separately.",
      "Categories with no actual in month.",
      "Different assumptions by scenario.",
      "Closed projects must not receive forecast unless defined."
    ],
    "task_requirements": [
      "Aggregate approved actuals.",
      "Retrieve budget and scenario assumption.",
      "Build forecast for remaining months.",
      "Compare year-end forecast to annual budget.",
      "Use scenario selector to compare.",
      "Identify overruns and key drivers."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS",
        "Nested IF/IFS",
        "INDEX/MATCH 2-way",
        "XLOOKUP",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Absolute references",
        "Data validation for scenario selector"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for exception ranking"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Rolling forecast workbook",
      "Scenario comparison",
      "Budget/forecast exceptions",
      "Management summary"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-FIN-001-V01",
        "title": "Telecom Network O&M Rolling Forecast",
        "fictional_profile": "Telecom operator forecasting network maintenance costs",
        "changed_context": "Finance forecasts network site and region expenses.",
        "dataset_changes": "Replace projects with network regions/sites and categories with energy, parts and maintenance; use scenario-specific assumptions.",
        "task_changes": "Build actual-to-date and remaining-year scenarios.",
        "preserved_learning_objectives": "Same roll-forward, assumptions and budget comparison.",
        "difficulty_equivalence": "Same period and dimension complexity."
      },
      {
        "variation_id": "ADV-FIN-001-V02",
        "title": "Multi-Property Facilities Budget Forecast",
        "fictional_profile": "Facilities operator serving commercial properties",
        "changed_context": "Utilities and maintenance pressure may affect year-end budget.",
        "dataset_changes": "Replace projects with properties and centers with facility teams.",
        "task_changes": "Forecast remaining periods and compare to annual budget.",
        "preserved_learning_objectives": "Same model architecture.",
        "difficulty_equivalence": "No macroeconomic forecasting added."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-MKT-001",
    "title": "Customer Cohort & Campaign Attribution Analysis",
    "category": "Marketing & Customer Analytics",
    "difficulty": "Advanced",
    "industry": "E-commerce",
    "fictional_company": "PT BelanjaRaya Digital",
    "company_profile": "Marketplace with paid, owned, partner and affiliate acquisition",
    "operating_region": "Indonesia",
    "data_period": "Jan-Dec 2026",
    "business_background": "Growth team wants to understand quality of acquired cohorts and campaign contribution to first purchase where customers have multiple touchpoints.",
    "workplace_request": "Build first-purchase cohorts and apply last eligible touch attribution within defined campaign lookback windows; report repeat purchase retention.",
    "business_problem": {
      "primary": "Campaign reports count outcomes but do not link acquisition source with cohort-level repeat activity.",
      "questions": [
        "Which cohorts repeat purchase most strongly?",
        "Which campaigns/channels receive first-order attribution?",
        "How does retention vary by cohort age?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Customer_Master",
          "estimated_rows": 9000,
          "fields": [
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer ID",
              "example": "CUS-0001"
            },
            {
              "name": "Signup_Date",
              "type": "Date",
              "meaning": "Signup date",
              "example": "2026-01-02"
            },
            {
              "name": "Acquisition_Source",
              "type": "Text",
              "meaning": "Signup source",
              "example": "Affiliate"
            },
            {
              "name": "Customer_Segment",
              "type": "Text",
              "meaning": "Segment",
              "example": "New"
            }
          ]
        },
        {
          "table_name": "Orders",
          "estimated_rows": 38000,
          "fields": [
            {
              "name": "Order_ID",
              "type": "Text",
              "meaning": "Order ID",
              "example": "ORD-0001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-0001"
            },
            {
              "name": "Order_Date",
              "type": "Date",
              "meaning": "Order date",
              "example": "2026-01-18"
            },
            {
              "name": "Order_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Completed"
            },
            {
              "name": "Net_Revenue",
              "type": "Currency",
              "meaning": "Net revenue",
              "example": "425000"
            }
          ]
        },
        {
          "table_name": "Campaign_Touchpoints",
          "estimated_rows": 22000,
          "fields": [
            {
              "name": "Touchpoint_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "TP-0001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-0001"
            },
            {
              "name": "Touch_Date",
              "type": "Date",
              "meaning": "Touch date",
              "example": "2026-01-10"
            },
            {
              "name": "Campaign_ID",
              "type": "Text",
              "meaning": "Campaign",
              "example": "CMP-014"
            },
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "Channel",
              "example": "CH-02"
            },
            {
              "name": "Eligible_Flag",
              "type": "Text",
              "meaning": "Eligibility",
              "example": "Yes"
            }
          ]
        },
        {
          "table_name": "Campaign_Master",
          "estimated_rows": 120,
          "fields": [
            {
              "name": "Campaign_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "CMP-014"
            },
            {
              "name": "Campaign_Name",
              "type": "Text",
              "meaning": "Campaign",
              "example": "New Year Growth"
            },
            {
              "name": "Campaign_Objective",
              "type": "Text",
              "meaning": "Objective",
              "example": "Acquisition"
            },
            {
              "name": "Lookback_Days",
              "type": "Number",
              "meaning": "Lookback days",
              "example": "30"
            }
          ]
        },
        {
          "table_name": "Channel_Master",
          "estimated_rows": 10,
          "fields": [
            {
              "name": "Channel_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "CH-02"
            },
            {
              "name": "Channel_Name",
              "type": "Text",
              "meaning": "Channel",
              "example": "Paid Search"
            },
            {
              "name": "Channel_Group",
              "type": "Text",
              "meaning": "Group",
              "example": "Paid"
            }
          ]
        }
      ],
      "relationships": [
        "Orders and Touchpoints Customer_ID -> Customer_Master. Touchpoints Campaign_ID -> Campaign_Master. Channel_ID -> Channel_Master."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Multiple touchpoints before first order.",
      "Touchpoints after first order excluded.",
      "Cancelled/Returned orders excluded.",
      "Cohorts with partial observation window flagged."
    ],
    "task_requirements": [
      "Find first completed order and cohort month.",
      "Apply lookback and tie-break rules.",
      "Aggregate attributed acquisition by campaign/channel/cohort.",
      "Build repeat purchase retention by cohort age.",
      "Separate fully observed and partial cohorts.",
      "Interpret acquisition volume with repeat activity."
    ],
    "excel_competencies": {
      "core": [
        "XLOOKUP",
        "INDEX/MATCH",
        "Nested IF/IFS",
        "SUMIFS/COUNTIFS",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "Composite helper keys",
        "Date calculations",
        "Dynamic arrays for event ranking"
      ],
      "optional_or_alternative": [
        "Power Query as optional future approach; not required"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Cohort workbook",
      "Retention matrix",
      "Campaign/channel acquisition summary",
      "Methodology note",
      "Recommendations"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-MKT-001-V01",
        "title": "Subscription Media Acquisition Cohorts",
        "fictional_profile": "Subscription media service",
        "changed_context": "Connect trial touchpoints to first paid subscription and renewal cohorts.",
        "dataset_changes": "Replace orders with paid subscription events and touchpoints with subscription campaign interactions.",
        "task_changes": "Build first-paid cohorts and renewal matrix.",
        "preserved_learning_objectives": "Same cohort and last-touch attribution logic.",
        "difficulty_equivalence": "Same data/event complexity; no predictive model."
      },
      {
        "variation_id": "ADV-MKT-001-V02",
        "title": "B2B SaaS Lead-to-Customer Cohorts",
        "fictional_profile": "B2B SaaS provider",
        "changed_context": "Analyze campaign attribution to first won account.",
        "dataset_changes": "Use account events lead-qualified-opportunity-won and one defined conversion event.",
        "task_changes": "Build account cohorts and attributed campaign matrix.",
        "preserved_learning_objectives": "Same attribution and cohort objectives.",
        "difficulty_equivalence": "No multi-touch weighted attribution or pipeline forecast."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-HR-001",
    "title": "Workforce Capacity & Productivity Planning",
    "category": "HR & Workforce",
    "difficulty": "Advanced",
    "industry": "Healthcare Administration",
    "fictional_company": "PT Sehat Administrasi Nusantara",
    "company_profile": "Healthcare back-office administration provider with multi-shift units; no patient clinical data",
    "operating_region": "Indonesia",
    "data_period": "Jan-Jun 2026",
    "business_background": "Leaders need to compare administrative workload with staffed capacity by unit and shift.",
    "workplace_request": "Combine employee shifts, attendance, approved overtime and processed administrative case volume to calculate utilization and capacity gaps.",
    "business_problem": {
      "primary": "Headcount alone does not explain effective capacity or workload pressure by shift.",
      "questions": [
        "Which unit/shift has high workload per capacity hour?",
        "Where does overtime cover capacity shortages?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Workforce_Shifts",
          "estimated_rows": 14000,
          "fields": [
            {
              "name": "Shift_Record_ID",
              "type": "Text",
              "meaning": "Shift record",
              "example": "SHR-0001"
            },
            {
              "name": "Employee_ID",
              "type": "Text",
              "meaning": "Employee",
              "example": "EMP-001"
            },
            {
              "name": "Work_Date",
              "type": "Date",
              "meaning": "Date",
              "example": "2026-01-03"
            },
            {
              "name": "Unit_ID",
              "type": "Text",
              "meaning": "Unit",
              "example": "UNIT-03"
            },
            {
              "name": "Shift_Code",
              "type": "Text",
              "meaning": "Shift",
              "example": "S2"
            },
            {
              "name": "Scheduled_Hours",
              "type": "Number",
              "meaning": "Scheduled",
              "example": "8"
            },
            {
              "name": "Actual_Hours",
              "type": "Number",
              "meaning": "Worked hours",
              "example": "7.5"
            },
            {
              "name": "Attendance_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Present"
            },
            {
              "name": "Approved_OT_Hours",
              "type": "Number",
              "meaning": "Approved OT",
              "example": "1"
            }
          ]
        },
        {
          "table_name": "Employee_Master",
          "estimated_rows": 950,
          "fields": [
            {
              "name": "Employee_ID",
              "type": "Text",
              "meaning": "Employee",
              "example": "EMP-001"
            },
            {
              "name": "Role_ID",
              "type": "Text",
              "meaning": "Role",
              "example": "ROLE-04"
            },
            {
              "name": "Unit_ID",
              "type": "Text",
              "meaning": "Unit",
              "example": "UNIT-03"
            },
            {
              "name": "Employment_Type",
              "type": "Text",
              "meaning": "Type",
              "example": "Full-time"
            },
            {
              "name": "FTE_Factor",
              "type": "Number",
              "meaning": "FTE factor",
              "example": "1"
            },
            {
              "name": "Employment_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            }
          ]
        },
        {
          "table_name": "Service_Volume",
          "estimated_rows": 3600,
          "fields": [
            {
              "name": "Volume_Record_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "VOL-001"
            },
            {
              "name": "Work_Date",
              "type": "Date",
              "meaning": "Date",
              "example": "2026-01-03"
            },
            {
              "name": "Unit_ID",
              "type": "Text",
              "meaning": "Unit",
              "example": "UNIT-03"
            },
            {
              "name": "Shift_Code",
              "type": "Text",
              "meaning": "Shift",
              "example": "S2"
            },
            {
              "name": "Cases_Processed",
              "type": "Number",
              "meaning": "Cases",
              "example": "420"
            },
            {
              "name": "Standard_Minutes_Per_Case",
              "type": "Number",
              "meaning": "Standard minutes",
              "example": "5"
            }
          ]
        },
        {
          "table_name": "Role_Capacity",
          "estimated_rows": 20,
          "fields": [
            {
              "name": "Role_ID",
              "type": "Text",
              "meaning": "Role",
              "example": "ROLE-04"
            },
            {
              "name": "Role_Name",
              "type": "Text",
              "meaning": "Role name",
              "example": "Document Reviewer"
            },
            {
              "name": "Target_Productive_Ratio",
              "type": "Percentage",
              "meaning": "Productive ratio",
              "example": "0.82"
            }
          ]
        },
        {
          "table_name": "Unit_Master",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Unit_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "UNIT-03"
            },
            {
              "name": "Unit_Name",
              "type": "Text",
              "meaning": "Unit",
              "example": "Claims Administration"
            },
            {
              "name": "Service_Group",
              "type": "Text",
              "meaning": "Service group",
              "example": "Back Office"
            }
          ]
        }
      ],
      "relationships": [
        "Employee shift -> Employee_Master. Workload matches by date+unit+shift. Role_Capacity maps by Role_ID. Unit IDs map to Unit_Master."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Absent/partial shifts.",
      "Pending/rejected OT.",
      "Unit-shifts without volume.",
      "Different productive ratios by role."
    ],
    "task_requirements": [
      "Join staff role and unit.",
      "Calculate eligible actual hours and capacity.",
      "Aggregate workload hours by unit/shift/month.",
      "Calculate utilization and gap.",
      "Compare OT/absence with workload pressure.",
      "Identify shifts requiring review."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS/COUNTIFS",
        "Nested IF/IFS",
        "XLOOKUP",
        "INDEX/MATCH for role capacity",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Date grouping",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for exception ranking"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Capacity workbook",
      "Utilization matrix",
      "OT and absence analysis",
      "Workforce recommendations"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-HR-001-V01",
        "title": "Insurance Claims Processing Capacity Plan",
        "fictional_profile": "Insurance back-office claims administrator",
        "changed_context": "Match claim-processing volumes with staff capacity.",
        "dataset_changes": "Change service volume to claim classes and standard processing minutes; keep role capacity and shift tables.",
        "task_changes": "Calculate workload, capacity, utilization and OT exposure.",
        "preserved_learning_objectives": "Same capacity model and aggregation.",
        "difficulty_equivalence": "Similar shift and role complexity."
      },
      {
        "variation_id": "ADV-HR-001-V02",
        "title": "Airport Ground Administration Workforce Review",
        "fictional_profile": "Airport back-office operations administration",
        "changed_context": "Demand varies by day and shift.",
        "dataset_changes": "Replace healthcare units with document, baggage-support admin and operations-control admin; synthetic workload only.",
        "task_changes": "Review capacity and workload gaps by shift.",
        "preserved_learning_objectives": "Same capacity and workforce metrics.",
        "difficulty_equivalence": "No passenger-sensitive or safety decisions."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-OPS-001",
    "title": "Production Efficiency & Root-Cause Investigation",
    "category": "Operations & Quality",
    "difficulty": "Advanced",
    "industry": "Automotive Components",
    "fictional_company": "PT Mekar Komponen Otomotif",
    "company_profile": "Automotive component plant with multiple work centers and shifts",
    "operating_region": "West Java",
    "data_period": "Jan-Jun 2026",
    "business_background": "Plant Manager sees variation in output, downtime and defects across work centers and needs an integrated view to prioritize investigation.",
    "workplace_request": "Reconcile production runs, downtime events and quality checks; calculate availability, performance proxy and first-pass yield.",
    "business_problem": {
      "primary": "Separate dashboards hide how downtime and quality patterns overlap.",
      "questions": [
        "Which work centers have high verified downtime?",
        "Where is first-pass yield low?",
        "Which combined outliers need investigation?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Production_Runs",
          "estimated_rows": 9000,
          "fields": [
            {
              "name": "Run_ID",
              "type": "Text",
              "meaning": "Run ID",
              "example": "RUN-001"
            },
            {
              "name": "Production_Date",
              "type": "Date",
              "meaning": "Date",
              "example": "2026-01-03"
            },
            {
              "name": "Work_Center_ID",
              "type": "Text",
              "meaning": "Work center",
              "example": "WC-02"
            },
            {
              "name": "Shift_Code",
              "type": "Text",
              "meaning": "Shift",
              "example": "S1"
            },
            {
              "name": "Product_ID",
              "type": "Text",
              "meaning": "Product",
              "example": "PART-04"
            },
            {
              "name": "Planned_Minutes",
              "type": "Number",
              "meaning": "Planned min",
              "example": "480"
            },
            {
              "name": "Actual_Run_Minutes",
              "type": "Number",
              "meaning": "Actual runtime",
              "example": "410"
            },
            {
              "name": "Ideal_Cycle_Seconds",
              "type": "Number",
              "meaning": "Ideal cycle",
              "example": "18"
            },
            {
              "name": "Total_Units",
              "type": "Number",
              "meaning": "Output",
              "example": "1200"
            }
          ]
        },
        {
          "table_name": "Downtime_Events",
          "estimated_rows": 5200,
          "fields": [
            {
              "name": "Downtime_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "DT-001"
            },
            {
              "name": "Run_ID",
              "type": "Text",
              "meaning": "Run",
              "example": "RUN-001"
            },
            {
              "name": "Duration_Minutes",
              "type": "Number",
              "meaning": "Duration",
              "example": "35"
            },
            {
              "name": "Downtime_Code",
              "type": "Text",
              "meaning": "Code",
              "example": "DT-04"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Verification",
              "example": "Verified"
            }
          ]
        },
        {
          "table_name": "Quality_Checks",
          "estimated_rows": 12500,
          "fields": [
            {
              "name": "QC_ID",
              "type": "Text",
              "meaning": "QC ID",
              "example": "QC-001"
            },
            {
              "name": "Run_ID",
              "type": "Text",
              "meaning": "Run",
              "example": "RUN-001"
            },
            {
              "name": "Inspected_Units",
              "type": "Number",
              "meaning": "Inspected",
              "example": "200"
            },
            {
              "name": "First_Pass_Defects",
              "type": "Number",
              "meaning": "First-pass defects",
              "example": "8"
            },
            {
              "name": "Rework_Units",
              "type": "Number",
              "meaning": "Rework",
              "example": "5"
            },
            {
              "name": "Scrap_Units",
              "type": "Number",
              "meaning": "Scrap",
              "example": "3"
            }
          ]
        },
        {
          "table_name": "Work_Center_Master",
          "estimated_rows": 18,
          "fields": [
            {
              "name": "Work_Center_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "WC-02"
            },
            {
              "name": "Work_Center_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "CNC Cell B"
            },
            {
              "name": "Plant",
              "type": "Text",
              "meaning": "Plant",
              "example": "Plant 1"
            }
          ]
        },
        {
          "table_name": "Downtime_Code_Master",
          "estimated_rows": 16,
          "fields": [
            {
              "name": "Downtime_Code",
              "type": "Text",
              "meaning": "Code",
              "example": "DT-04"
            },
            {
              "name": "Downtime_Category",
              "type": "Text",
              "meaning": "Category",
              "example": "Mechanical"
            },
            {
              "name": "Controllability",
              "type": "Text",
              "meaning": "Context",
              "example": "Internal"
            }
          ]
        }
      ],
      "relationships": [
        "Downtime_Events.Run_ID -> Production_Runs. Quality_Checks.Run_ID -> Production_Runs. Work center and downtime code -> master tables."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Multiple downtime events per run.",
      "Some unverified events.",
      "Multiple QC checks may be lots.",
      "Low-volume shifts."
    ],
    "task_requirements": [
      "Aggregate verified downtime by run.",
      "Aggregate QC without double counting.",
      "Calculate availability, performance proxy and FPY.",
      "Compare work center/shift/product.",
      "Build outlier investigation shortlist.",
      "Write hypotheses as hypotheses, not proven root causes."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS/COUNTIFS",
        "Nested IF/IFS",
        "XLOOKUP",
        "INDEX/MATCH",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Helper calculations",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for ranked exceptions"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Production efficiency workbook",
      "Performance matrix",
      "Downtime/quality Pareto",
      "Investigation shortlist"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-OPS-001-V01",
        "title": "Electronics Assembly Line Efficiency Review",
        "fictional_profile": "Electronics assembly and test plant",
        "changed_context": "Compare line output, stoppage and first-pass defects.",
        "dataset_changes": "Change work centers, products and downtime category list; preserve run-event-QC relationships.",
        "task_changes": "Calculate availability, performance proxy and yield.",
        "preserved_learning_objectives": "Same integrated operational analysis.",
        "difficulty_equivalence": "Same event density and measurement rules."
      },
      {
        "variation_id": "ADV-OPS-001-V02",
        "title": "Food Packaging Line Throughput Investigation",
        "fictional_profile": "Filling/sealing/labeling production facility",
        "changed_context": "Integrate downtime and quality observations by shift.",
        "dataset_changes": "Change products/process labels; retain non-overlapping inspection sample rules.",
        "task_changes": "Review throughput, downtime and first-pass yield.",
        "preserved_learning_objectives": "Same formula and interpretation scope.",
        "difficulty_equivalence": "No external food safety rules."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-LOG-001",
    "title": "Distribution Network & Carrier Performance Analysis",
    "category": "Logistics & Supply Chain",
    "difficulty": "Advanced",
    "industry": "Cold-Chain Logistics",
    "fictional_company": "PT Rantai Dingin Logistik",
    "company_profile": "Cold-chain 3PL with multi-hub lanes and refrigerated carriers",
    "operating_region": "Indonesia",
    "data_period": "Jan-Sep 2026",
    "business_background": "Operations Director needs a carrier/lane scorecard combining service, cost and temperature excursion evidence.",
    "workplace_request": "Evaluate on-time delivery, cost per kg and temperature excursion by lane/carrier using supplied tolerance policy.",
    "business_problem": {
      "primary": "Carrier scorecards show on-time only and do not combine cost or multi-event temperature readings.",
      "questions": [
        "Which lane/carrier has highest service exposure?",
        "How do cost and on-time performance trade off?",
        "Which shipments have excursion flags?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Shipment_Fact",
          "estimated_rows": 16000,
          "fields": [
            {
              "name": "Shipment_ID",
              "type": "Text",
              "meaning": "Shipment",
              "example": "SHP-001"
            },
            {
              "name": "Booking_Date",
              "type": "Date",
              "meaning": "Booking",
              "example": "2026-01-02"
            },
            {
              "name": "Promised_Arrival",
              "type": "DateTime",
              "meaning": "Promised",
              "example": "2026-01-05 18:00"
            },
            {
              "name": "Actual_Arrival",
              "type": "DateTime",
              "meaning": "Actual",
              "example": "2026-01-05 20:30"
            },
            {
              "name": "Carrier_ID",
              "type": "Text",
              "meaning": "Carrier",
              "example": "CAR-04"
            },
            {
              "name": "Lane_ID",
              "type": "Text",
              "meaning": "Lane",
              "example": "LANE-12"
            },
            {
              "name": "Weight_Kg",
              "type": "Number",
              "meaning": "Weight",
              "example": "850"
            },
            {
              "name": "Actual_Cost",
              "type": "Currency",
              "meaning": "Cost",
              "example": "6200000"
            },
            {
              "name": "Shipment_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Delivered"
            }
          ]
        },
        {
          "table_name": "Temperature_Events",
          "estimated_rows": 42000,
          "fields": [
            {
              "name": "Event_ID",
              "type": "Text",
              "meaning": "Event ID",
              "example": "TMP-001"
            },
            {
              "name": "Shipment_ID",
              "type": "Text",
              "meaning": "Shipment",
              "example": "SHP-001"
            },
            {
              "name": "Event_Time",
              "type": "DateTime",
              "meaning": "Timestamp",
              "example": "2026-01-04 13:00"
            },
            {
              "name": "Temperature_C",
              "type": "Number",
              "meaning": "Temperature C",
              "example": "-14.5"
            },
            {
              "name": "Event_Type",
              "type": "Text",
              "meaning": "Type",
              "example": "Sensor Reading"
            }
          ]
        },
        {
          "table_name": "Lane_Master",
          "estimated_rows": 45,
          "fields": [
            {
              "name": "Lane_ID",
              "type": "Text",
              "meaning": "Lane",
              "example": "LANE-12"
            },
            {
              "name": "Origin_Hub",
              "type": "Text",
              "meaning": "Origin",
              "example": "HUB-01"
            },
            {
              "name": "Destination_Hub",
              "type": "Text",
              "meaning": "Destination",
              "example": "HUB-08"
            },
            {
              "name": "Allowed_Transit_Hours",
              "type": "Number",
              "meaning": "Target hours",
              "example": "42"
            }
          ]
        },
        {
          "table_name": "Carrier_Master",
          "estimated_rows": 22,
          "fields": [
            {
              "name": "Carrier_ID",
              "type": "Text",
              "meaning": "ID",
              "example": "CAR-04"
            },
            {
              "name": "Carrier_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "PolarMove"
            },
            {
              "name": "Carrier_Type",
              "type": "Text",
              "meaning": "Type",
              "example": "Reefer Truck"
            }
          ]
        },
        {
          "table_name": "Temperature_Policy",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Product_Temp_Class",
              "type": "Text",
              "meaning": "Class",
              "example": "FROZEN"
            },
            {
              "name": "Min_Temp_C",
              "type": "Number",
              "meaning": "Minimum C",
              "example": "-25"
            },
            {
              "name": "Max_Temp_C",
              "type": "Number",
              "meaning": "Maximum C",
              "example": "-18"
            },
            {
              "name": "Excursion_Grace_Minutes",
              "type": "Number",
              "meaning": "Grace minutes",
              "example": "20"
            }
          ]
        }
      ],
      "relationships": [
        "Shipment carrier/lane map to masters. Temperature events map by Shipment_ID. Each shipment has a product temperature class matched to policy."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Multiple readings per shipment.",
      "Brief excursions within grace period.",
      "Open shipments.",
      "Low-volume lanes."
    ],
    "task_requirements": [
      "Calculate delivered-only on-time.",
      "Apply temperature range/grace rule.",
      "Consolidate excursion to shipment level.",
      "Calculate cost per kg and transit variance.",
      "Build lane/carrier scorecards.",
      "Explain trade-offs and limitations."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS/COUNTIFS",
        "Nested IF/IFS",
        "XLOOKUP",
        "INDEX/MATCH for policy",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "DateTime calculations",
        "Helper flags"
      ],
      "optional_or_alternative": [
        "Dynamic array exception list"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Carrier/lane scorecard",
      "Shipment exception register",
      "Cost/service/excursion matrix",
      "Operations recommendation"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-LOG-001-V01",
        "title": "Pharmaceutical Temperature-Controlled Distribution",
        "fictional_profile": "Temperature-controlled health product distributor",
        "changed_context": "Compare carriers using company-approved temperature ranges.",
        "dataset_changes": "Change shipment classes and temperature policy rows; keep event-to-shipment relationships.",
        "task_changes": "Create shipment excursion flag and carrier scorecard.",
        "preserved_learning_objectives": "Same multi-event consolidation and service-cost analysis.",
        "difficulty_equivalence": "Use scenario-defined thresholds only."
      },
      {
        "variation_id": "ADV-LOG-001-V02",
        "title": "Fresh Produce Export Logistics",
        "fictional_profile": "Cold-chain exporter moving produce to ports",
        "changed_context": "Review transit time, cost and temperature exposure.",
        "dataset_changes": "Change lanes, carriers, temperature bands and delivery milestones.",
        "task_changes": "Compare carrier and lane performance.",
        "preserved_learning_objectives": "Same dataset complexity and measures.",
        "difficulty_equivalence": "No shelf-life prediction model."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-CS-001",
    "title": "Service-Level Performance & Escalation Analysis",
    "category": "Customer Service & Experience",
    "difficulty": "Advanced",
    "industry": "SaaS",
    "fictional_company": "PT Aplikasi Kerja Cloud",
    "company_profile": "B2B SaaS with support tiers, contract SLA and escalation workflow",
    "operating_region": "Indonesia and APAC",
    "data_period": "Jan-Sep 2026",
    "business_background": "Customer Success Director needs response and resolution performance against customer-specific service commitments. Ticket event histories include pauses and escalations.",
    "workplace_request": "Reconstruct first response and resolution elapsed times, subtract eligible pause intervals under supplied rules, and compare to contract SLA by priority.",
    "business_problem": {
      "primary": "Ticket close-time summaries hide first response breaches and tier-specific targets.",
      "questions": [
        "Which tier/priority has the highest SLA breach?",
        "Which queue shows backlog/escalation pressure?",
        "How do eligible pauses affect SLA time?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Tickets",
          "estimated_rows": 11000,
          "fields": [
            {
              "name": "Ticket_ID",
              "type": "Text",
              "meaning": "Ticket",
              "example": "TKT-001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-101"
            },
            {
              "name": "Created_At",
              "type": "DateTime",
              "meaning": "Created timestamp",
              "example": "2026-01-03 09:00"
            },
            {
              "name": "Priority",
              "type": "Text",
              "meaning": "Priority",
              "example": "P1"
            },
            {
              "name": "Category_ID",
              "type": "Text",
              "meaning": "Category",
              "example": "CAT-04"
            },
            {
              "name": "Assigned_Team_ID",
              "type": "Text",
              "meaning": "Team",
              "example": "TEAM-02"
            },
            {
              "name": "Current_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Resolved"
            },
            {
              "name": "Resolved_At",
              "type": "DateTime",
              "meaning": "Resolved timestamp",
              "example": "2026-01-03 16:30"
            }
          ]
        },
        {
          "table_name": "Ticket_Events",
          "estimated_rows": 32000,
          "fields": [
            {
              "name": "Event_ID",
              "type": "Text",
              "meaning": "Event",
              "example": "EVT-001"
            },
            {
              "name": "Ticket_ID",
              "type": "Text",
              "meaning": "Ticket",
              "example": "TKT-001"
            },
            {
              "name": "Event_Time",
              "type": "DateTime",
              "meaning": "Timestamp",
              "example": "2026-01-03 10:00"
            },
            {
              "name": "Event_Type",
              "type": "Text",
              "meaning": "Type",
              "example": "First Response"
            },
            {
              "name": "Pause_Eligible",
              "type": "Text",
              "meaning": "Pause eligible",
              "example": "No"
            },
            {
              "name": "Duration_Minutes",
              "type": "Number",
              "meaning": "Duration",
              "example": "45"
            }
          ]
        },
        {
          "table_name": "Customer_Contracts",
          "estimated_rows": 1600,
          "fields": [
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-101"
            },
            {
              "name": "Support_Tier",
              "type": "Text",
              "meaning": "Tier",
              "example": "Premium"
            },
            {
              "name": "Contract_Start",
              "type": "Date",
              "meaning": "Start",
              "example": "2025-10-01"
            },
            {
              "name": "Contract_End",
              "type": "Date",
              "meaning": "End",
              "example": "2026-09-30"
            },
            {
              "name": "SLA_Policy_ID",
              "type": "Text",
              "meaning": "Policy",
              "example": "SLA-PREM"
            }
          ]
        },
        {
          "table_name": "SLA_Policy",
          "estimated_rows": 24,
          "fields": [
            {
              "name": "SLA_Policy_ID",
              "type": "Text",
              "meaning": "Policy",
              "example": "SLA-PREM"
            },
            {
              "name": "Priority",
              "type": "Text",
              "meaning": "Priority",
              "example": "P1"
            },
            {
              "name": "First_Response_Target_Min",
              "type": "Number",
              "meaning": "Response target",
              "example": "30"
            },
            {
              "name": "Resolution_Target_Hours",
              "type": "Number",
              "meaning": "Resolution target",
              "example": "4"
            }
          ]
        },
        {
          "table_name": "Team_Master",
          "estimated_rows": 14,
          "fields": [
            {
              "name": "Team_ID",
              "type": "Text",
              "meaning": "Team",
              "example": "TEAM-02"
            },
            {
              "name": "Team_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Platform Support"
            },
            {
              "name": "Region",
              "type": "Text",
              "meaning": "Region",
              "example": "APAC"
            }
          ]
        }
      ],
      "relationships": [
        "Ticket_Events.Ticket_ID -> Tickets. Tickets.Customer_ID -> active Customer_Contracts. SLA policy matched by contract policy + ticket priority. Assigned team maps to Team_Master."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "No first response event.",
      "Multiple pause/resume events.",
      "Reopened tickets.",
      "Contracts expire during period.",
      "Some event sequences inconsistent."
    ],
    "task_requirements": [
      "Reconstruct first response and eligible pause time.",
      "Match active contract/SLA policy.",
      "Calculate adjusted response/resolution time.",
      "Classify met/breached.",
      "Aggregate by tier, priority, team and month.",
      "Flag backlog and ambiguous records."
    ],
    "excel_competencies": {
      "core": [
        "INDEX/MATCH",
        "XLOOKUP",
        "Nested IF/IFS",
        "SUMIFS/COUNTIFS",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "DateTime sequencing",
        "Composite keys"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for exception queue"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "SLA workbook",
      "Ticket-level audit trail",
      "Team/tier performance matrix",
      "Escalation exception summary"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-CS-001-V01",
        "title": "Managed IT Service Desk SLA Review",
        "fictional_profile": "Managed IT provider with enterprise support contracts",
        "changed_context": "Review response and resolution commitments by severity.",
        "dataset_changes": "Change contract tiers and ticket taxonomy; retain event history/pause rules.",
        "task_changes": "Calculate adjusted response and resolution SLA.",
        "preserved_learning_objectives": "Same event-sequence and policy matching.",
        "difficulty_equivalence": "Same event density and ambiguity cases."
      },
      {
        "variation_id": "ADV-CS-001-V02",
        "title": "Online Learning Platform Support Escalation",
        "fictional_profile": "EdTech platform supporting institutions and learners",
        "changed_context": "Review ticket queue by institution tier and severity.",
        "dataset_changes": "Use institution plans and platform support categories instead of telecom/SaaS.",
        "task_changes": "Analyze first response, adjusted resolution and escalation.",
        "preserved_learning_objectives": "Same service-level calculations.",
        "difficulty_equivalence": "No learning outcome inference."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-SAL-002",
    "title": "Revenue Leakage & Contract Compliance Audit",
    "category": "Sales & Revenue",
    "difficulty": "Advanced",
    "industry": "Telecommunications",
    "fictional_company": "PT Jaringan Digital Terpadu",
    "company_profile": "Enterprise connectivity operator with multi-site contracts and tariff options",
    "operating_region": "Indonesia",
    "data_period": "Jan-Sep 2026",
    "business_background": "Revenue Assurance must compare contracted charges with usage and posted invoices; possible exceptions include expired discounts and unbilled services.",
    "workplace_request": "Reconstruct expected charge per service-month from contract, tariff, discount and usage; compare against posted billed amount and classify exceptions.",
    "business_problem": {
      "primary": "Billing, contract terms and service usage are not reconciled at service-month grain.",
      "questions": [
        "Which service-months appear underbilled or overbilled?",
        "Which discounts are outside effective dates?",
        "Which exceptions have incomplete mappings?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Service_Contracts",
          "estimated_rows": 4200,
          "fields": [
            {
              "name": "Contract_Line_ID",
              "type": "Text",
              "meaning": "Contract line",
              "example": "CL-001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-202"
            },
            {
              "name": "Service_ID",
              "type": "Text",
              "meaning": "Service",
              "example": "SVC-001"
            },
            {
              "name": "Tariff_ID",
              "type": "Text",
              "meaning": "Tariff",
              "example": "TRF-10"
            },
            {
              "name": "Start_Date",
              "type": "Date",
              "meaning": "Start",
              "example": "2026-01-01"
            },
            {
              "name": "End_Date",
              "type": "Date",
              "meaning": "End",
              "example": "2026-12-31"
            },
            {
              "name": "Discount_ID",
              "type": "Text",
              "meaning": "Discount",
              "example": "DISC-02"
            },
            {
              "name": "Contract_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            }
          ]
        },
        {
          "table_name": "Service_Usage",
          "estimated_rows": 28000,
          "fields": [
            {
              "name": "Usage_ID",
              "type": "Text",
              "meaning": "Usage",
              "example": "USG-001"
            },
            {
              "name": "Service_ID",
              "type": "Text",
              "meaning": "Service",
              "example": "SVC-001"
            },
            {
              "name": "Usage_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Usage_Units",
              "type": "Number",
              "meaning": "Usage units",
              "example": "420"
            },
            {
              "name": "Usage_Type",
              "type": "Text",
              "meaning": "Type",
              "example": "GB"
            }
          ]
        },
        {
          "table_name": "Billing_Lines",
          "estimated_rows": 26000,
          "fields": [
            {
              "name": "Billing_Line_ID",
              "type": "Text",
              "meaning": "Billing line",
              "example": "BIL-001"
            },
            {
              "name": "Service_ID",
              "type": "Text",
              "meaning": "Service",
              "example": "SVC-001"
            },
            {
              "name": "Billing_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Billed_Amount",
              "type": "Currency",
              "meaning": "Billed amount",
              "example": "12500000"
            },
            {
              "name": "Invoice_Status",
              "type": "Text",
              "meaning": "Invoice status",
              "example": "Posted"
            }
          ]
        },
        {
          "table_name": "Tariff_Master",
          "estimated_rows": 18,
          "fields": [
            {
              "name": "Tariff_ID",
              "type": "Text",
              "meaning": "Tariff",
              "example": "TRF-10"
            },
            {
              "name": "Fixed_Monthly_Fee",
              "type": "Currency",
              "meaning": "Fixed fee",
              "example": "2500000"
            },
            {
              "name": "Rate_Per_Unit",
              "type": "Currency",
              "meaning": "Rate per unit",
              "example": "15000"
            },
            {
              "name": "Billing_Model",
              "type": "Text",
              "meaning": "Model",
              "example": "Fixed+Usage"
            }
          ]
        },
        {
          "table_name": "Discount_Master",
          "estimated_rows": 12,
          "fields": [
            {
              "name": "Discount_ID",
              "type": "Text",
              "meaning": "Discount",
              "example": "DISC-02"
            },
            {
              "name": "Discount_Pct",
              "type": "Percentage",
              "meaning": "Discount percent",
              "example": "0.10"
            },
            {
              "name": "Effective_From",
              "type": "Date",
              "meaning": "Start",
              "example": "2026-01-01"
            },
            {
              "name": "Effective_To",
              "type": "Date",
              "meaning": "End",
              "example": "2026-06-30"
            }
          ]
        }
      ],
      "relationships": [
        "Contract service IDs join to usage and billing at service-month. Tariff_ID and Discount_ID map to master tables. Effective contract date determines expected charge mapping."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Billing without contract mapping.",
      "Discount periods expire mid-year.",
      "Fixed fees apply in some zero-usage months.",
      "Duplicate billing lines aggregate before comparison."
    ],
    "task_requirements": [
      "Match effective contract and tariff.",
      "Aggregate usage/billing by service-month.",
      "Calculate expected charge and eligible discount.",
      "Compare expected vs billed.",
      "Classify potential under/overbilling.",
      "Create exception list with reason codes."
    ],
    "excel_competencies": {
      "core": [
        "INDEX/MATCH",
        "XLOOKUP",
        "Nested IF/IFS",
        "SUMIFS",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Date range logic",
        "Composite keys"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for exception queue"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Revenue assurance workbook",
      "Expected-vs-billed reconciliation",
      "Leakage candidate register",
      "Summary by tariff/customer/month"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-SAL-002-V01",
        "title": "Enterprise Cloud Connectivity Billing Review",
        "fictional_profile": "Cloud connectivity provider with recurring site charges",
        "changed_context": "Review expected fees vs invoice at site-service-month grain.",
        "dataset_changes": "Use site-service contracts, bandwidth tiers and promotion periods.",
        "task_changes": "Recalculate charge and flag billing variance.",
        "preserved_learning_objectives": "Same effective-date tariff/discount reconciliation.",
        "difficulty_equivalence": "Same month count and exception rules."
      },
      {
        "variation_id": "ADV-SAL-002-V02",
        "title": "Fleet Telematics Subscription Revenue Review",
        "fictional_profile": "Telematics provider billing device subscriptions and usage",
        "changed_context": "Review missing devices and discount expiry.",
        "dataset_changes": "Replace services with device subscriptions and telemetry units.",
        "task_changes": "Reconcile monthly fee plus usage against billing.",
        "preserved_learning_objectives": "Same temporal lookup and reconciliation.",
        "difficulty_equivalence": "No tax/regulatory interpretation."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-INV-002",
    "title": "Procurement Spend & Supplier Risk Assessment",
    "category": "Inventory & Procurement",
    "difficulty": "Advanced",
    "industry": "Construction",
    "fictional_company": "PT Pilar Konstruksi Utama",
    "company_profile": "Construction contractor with multi-project procurement and material suppliers",
    "operating_region": "Indonesia",
    "data_period": "FY2026 YTD",
    "business_background": "Procurement Director needs spend concentration, price variance against effective contract prices and delivery/quality indicators.",
    "workplace_request": "Reconcile PO lines with effective contract price and goods receipts; build supplier review matrix from operational evidence.",
    "business_problem": {
      "primary": "Spend totals alone do not reveal price variance, delivery reliability or rejected quantity.",
      "questions": [
        "Which suppliers have concentrated spend?",
        "Which PO lines show price variance?",
        "Which suppliers combine delay and rejection signals?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "PO_Lines",
          "estimated_rows": 9500,
          "fields": [
            {
              "name": "PO_Line_ID",
              "type": "Text",
              "meaning": "PO line",
              "example": "POL-001"
            },
            {
              "name": "PO_ID",
              "type": "Text",
              "meaning": "PO",
              "example": "PO-001"
            },
            {
              "name": "PO_Date",
              "type": "Date",
              "meaning": "PO date",
              "example": "2026-01-04"
            },
            {
              "name": "Supplier_ID",
              "type": "Text",
              "meaning": "Supplier",
              "example": "SUP-021"
            },
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-04"
            },
            {
              "name": "Material_ID",
              "type": "Text",
              "meaning": "Material",
              "example": "MAT-18"
            },
            {
              "name": "Ordered_Qty",
              "type": "Number",
              "meaning": "Qty ordered",
              "example": "500"
            },
            {
              "name": "PO_Unit_Price",
              "type": "Currency",
              "meaning": "Unit price",
              "example": "145000"
            },
            {
              "name": "Expected_Date",
              "type": "Date",
              "meaning": "Expected",
              "example": "2026-01-12"
            },
            {
              "name": "PO_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Open"
            }
          ]
        },
        {
          "table_name": "Contract_Price",
          "estimated_rows": 620,
          "fields": [
            {
              "name": "Contract_Line_ID",
              "type": "Text",
              "meaning": "Contract line",
              "example": "CTL-001"
            },
            {
              "name": "Supplier_ID",
              "type": "Text",
              "meaning": "Supplier",
              "example": "SUP-021"
            },
            {
              "name": "Material_ID",
              "type": "Text",
              "meaning": "Material",
              "example": "MAT-18"
            },
            {
              "name": "Effective_From",
              "type": "Date",
              "meaning": "Start",
              "example": "2026-01-01"
            },
            {
              "name": "Effective_To",
              "type": "Date",
              "meaning": "End",
              "example": "2026-06-30"
            },
            {
              "name": "Agreed_Unit_Price",
              "type": "Currency",
              "meaning": "Agreed price",
              "example": "138000"
            }
          ]
        },
        {
          "table_name": "Goods_Receipts",
          "estimated_rows": 10500,
          "fields": [
            {
              "name": "Receipt_ID",
              "type": "Text",
              "meaning": "Receipt",
              "example": "GR-001"
            },
            {
              "name": "PO_Line_ID",
              "type": "Text",
              "meaning": "PO line",
              "example": "POL-001"
            },
            {
              "name": "Receipt_Date",
              "type": "Date",
              "meaning": "Receipt date",
              "example": "2026-01-13"
            },
            {
              "name": "Received_Qty",
              "type": "Number",
              "meaning": "Received",
              "example": "480"
            },
            {
              "name": "Accepted_Qty",
              "type": "Number",
              "meaning": "Accepted",
              "example": "470"
            },
            {
              "name": "Rejected_Qty",
              "type": "Number",
              "meaning": "Rejected",
              "example": "10"
            }
          ]
        },
        {
          "table_name": "Supplier_Master",
          "estimated_rows": 120,
          "fields": [
            {
              "name": "Supplier_ID",
              "type": "Text",
              "meaning": "Supplier ID",
              "example": "SUP-021"
            },
            {
              "name": "Supplier_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Batu Prima"
            },
            {
              "name": "Supplier_Category",
              "type": "Text",
              "meaning": "Category",
              "example": "Aggregates"
            },
            {
              "name": "Supplier_Region",
              "type": "Text",
              "meaning": "Region",
              "example": "Central Java"
            }
          ]
        },
        {
          "table_name": "Project_Master",
          "estimated_rows": 24,
          "fields": [
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-04"
            },
            {
              "name": "Project_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Bridge Package 04"
            },
            {
              "name": "Project_Region",
              "type": "Text",
              "meaning": "Region",
              "example": "Central Java"
            },
            {
              "name": "Project_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            }
          ]
        }
      ],
      "relationships": [
        "Receipts.PO_Line_ID -> PO_Lines. PO line maps to effective contract price by supplier+material+PO date. Supplier and Project IDs map to masters."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Multiple effective price periods.",
      "Partial receipts.",
      "Rejected quantity.",
      "Missing effective contract match.",
      "Low-volume suppliers."
    ],
    "task_requirements": [
      "Match effective contract price.",
      "Calculate unit and total price variance.",
      "Aggregate received/accepted/rejected.",
      "Calculate on-time and acceptance rates.",
      "Analyze spend concentration by supplier/project.",
      "Build review matrix with volume caveats."
    ],
    "excel_competencies": {
      "core": [
        "INDEX/MATCH",
        "XLOOKUP",
        "SUMIFS/COUNTIFS",
        "Nested IF/IFS",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Composite keys",
        "Date range logic",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for exception list"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Procurement spend workbook",
      "Price variance analysis",
      "Delivery/quality scorecard",
      "Supplier concentration and action list"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-INV-002-V01",
        "title": "Industrial Maintenance Procurement Review",
        "fictional_profile": "Maintenance contractor sourcing spare parts and services",
        "changed_context": "Review price, delivery and acceptance quality.",
        "dataset_changes": "Change material/service groups and supplier categories; keep PO/contract/receipt joins.",
        "task_changes": "Build supplier matrix and concentration view.",
        "preserved_learning_objectives": "Effective price lookup and multi-metric evaluation.",
        "difficulty_equivalence": "Same complexity and no regulatory ranking."
      },
      {
        "variation_id": "ADV-INV-002-V02",
        "title": "Food Manufacturing Ingredient Procurement Review",
        "fictional_profile": "Food manufacturer sourcing ingredients and packaging",
        "changed_context": "Assess supplier delivery and accepted quantity.",
        "dataset_changes": "Change material categories and add storage type; preserve effective contract periods.",
        "task_changes": "Compare price, delivery and receipt quality.",
        "preserved_learning_objectives": "Same scope and difficulty.",
        "difficulty_equivalence": "No food certification assumption."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-FIN-002",
    "title": "Project Cost Allocation & Margin Analysis",
    "category": "Finance & Budget",
    "difficulty": "Advanced",
    "industry": "Engineering Consultancy",
    "fictional_company": "PT Rekayasa Cipta Konsultan",
    "company_profile": "Multi-discipline engineering consultancy with time-based and fixed-fee projects",
    "operating_region": "Indonesia",
    "data_period": "Jan-Dec 2026",
    "business_background": "Finance needs project delivery cost compared with posted client billing; time records require effective-dated labor cost rates.",
    "workplace_request": "Allocate staff labor cost, approved expenses and posted billing to projects; calculate contribution and staff billable utilization.",
    "business_problem": {
      "primary": "Project profitability is unclear because timesheets, rates, expenses and billing are stored separately.",
      "questions": [
        "Which projects have low contribution?",
        "How does billable utilization vary?",
        "Are time costs and billed amounts aligned?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Time_Entries",
          "estimated_rows": 42000,
          "fields": [
            {
              "name": "Time_Entry_ID",
              "type": "Text",
              "meaning": "Timesheet ID",
              "example": "TE-001"
            },
            {
              "name": "Work_Date",
              "type": "Date",
              "meaning": "Work date",
              "example": "2026-01-03"
            },
            {
              "name": "Employee_ID",
              "type": "Text",
              "meaning": "Employee",
              "example": "EMP-012"
            },
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-014"
            },
            {
              "name": "Activity_Code",
              "type": "Text",
              "meaning": "Activity",
              "example": "DESIGN"
            },
            {
              "name": "Hours",
              "type": "Number",
              "meaning": "Hours",
              "example": "7.5"
            },
            {
              "name": "Billable_Flag",
              "type": "Text",
              "meaning": "Billable",
              "example": "Yes"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Approval",
              "example": "Approved"
            }
          ]
        },
        {
          "table_name": "Staff_Rates",
          "estimated_rows": 650,
          "fields": [
            {
              "name": "Rate_ID",
              "type": "Text",
              "meaning": "Rate ID",
              "example": "RATE-001"
            },
            {
              "name": "Employee_ID",
              "type": "Text",
              "meaning": "Employee",
              "example": "EMP-012"
            },
            {
              "name": "Effective_From",
              "type": "Date",
              "meaning": "Start",
              "example": "2026-01-01"
            },
            {
              "name": "Effective_To",
              "type": "Date",
              "meaning": "End",
              "example": "2026-06-30"
            },
            {
              "name": "Cost_Rate_Per_Hour",
              "type": "Currency",
              "meaning": "Cost rate",
              "example": "185000"
            },
            {
              "name": "Billing_Rate_Per_Hour",
              "type": "Currency",
              "meaning": "Billing rate",
              "example": "320000"
            }
          ]
        },
        {
          "table_name": "Project_Expenses",
          "estimated_rows": 8200,
          "fields": [
            {
              "name": "Expense_ID",
              "type": "Text",
              "meaning": "Expense ID",
              "example": "PEX-001"
            },
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-014"
            },
            {
              "name": "Expense_Date",
              "type": "Date",
              "meaning": "Date",
              "example": "2026-01-05"
            },
            {
              "name": "Expense_Category",
              "type": "Text",
              "meaning": "Category",
              "example": "Travel"
            },
            {
              "name": "Amount",
              "type": "Currency",
              "meaning": "Amount",
              "example": "1750000"
            },
            {
              "name": "Approval_Status",
              "type": "Text",
              "meaning": "Approval",
              "example": "Approved"
            }
          ]
        },
        {
          "table_name": "Project_Master",
          "estimated_rows": 260,
          "fields": [
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-014"
            },
            {
              "name": "Project_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Bridge Design Package"
            },
            {
              "name": "Service_Line",
              "type": "Text",
              "meaning": "Service line",
              "example": "Infrastructure"
            },
            {
              "name": "Billing_Model",
              "type": "Text",
              "meaning": "Billing model",
              "example": "Time and Materials"
            },
            {
              "name": "Project_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            }
          ]
        },
        {
          "table_name": "Client_Billing",
          "estimated_rows": 3200,
          "fields": [
            {
              "name": "Billing_ID",
              "type": "Text",
              "meaning": "Billing ID",
              "example": "BIL-001"
            },
            {
              "name": "Project_ID",
              "type": "Text",
              "meaning": "Project",
              "example": "PRJ-014"
            },
            {
              "name": "Billing_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Net_Billed_Amount",
              "type": "Currency",
              "meaning": "Billed amount",
              "example": "85000000"
            },
            {
              "name": "Billing_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Posted"
            }
          ]
        }
      ],
      "relationships": [
        "Time entries map to employee, project and effective-dated staff rate. Expenses and billing map to Project_ID. Project master supplies billing model."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Multiple rate periods per employee.",
      "Pending/unapproved time and expenses.",
      "Some project-months have no billing.",
      "Non-billable time still incurs cost."
    ],
    "task_requirements": [
      "Match effective rate by employee/date.",
      "Calculate approved labor cost and billable hours.",
      "Aggregate approved expenses.",
      "Calculate project cost and posted billing.",
      "Calculate contribution/margin.",
      "Compare utilization by staff/service line.",
      "Flag missing rate and billing exceptions."
    ],
    "excel_competencies": {
      "core": [
        "INDEX/MATCH",
        "XLOOKUP",
        "SUMIFS",
        "Nested IF/IFS",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Effective date matching",
        "Composite keys",
        "Conditional formatting"
      ],
      "optional_or_alternative": [
        "Dynamic arrays for project exceptions"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Project margin workbook",
      "Staff utilization summary",
      "Profitability matrix",
      "Missing rate/billing exception list",
      "Finance memo"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-FIN-002-V01",
        "title": "IT Implementation Project Margin Review",
        "fictional_profile": "Technology consultancy delivering systems implementation",
        "changed_context": "Compare delivery costs with client milestone billings.",
        "dataset_changes": "Change activity codes and service lines; preserve time-rate-expense-billing links.",
        "task_changes": "Calculate delivery cost, utilization and contribution.",
        "preserved_learning_objectives": "Same effective-date rate lookup and aggregation.",
        "difficulty_equivalence": "Same data density and complexity."
      },
      {
        "variation_id": "ADV-FIN-002-V02",
        "title": "Architecture Consultancy Portfolio Review",
        "fictional_profile": "Architecture firm with phased design projects",
        "changed_context": "Review project margin after labor and reimbursable expense.",
        "dataset_changes": "Change service lines and activity codes to architectural phases.",
        "task_changes": "Compare labor, expense and client billing by project.",
        "preserved_learning_objectives": "Same competencies and margin outcomes.",
        "difficulty_equivalence": "No accounting treatment added."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  },
  {
    "project_id": "ADV-MKT-002",
    "title": "Customer Lifetime Value & Churn Investigation",
    "category": "Marketing & Customer Analytics",
    "difficulty": "Advanced",
    "industry": "Digital Financial Services",
    "fictional_company": "PT Dompet Cerdas Digital",
    "company_profile": "Digital financial services application; synthetic non-bank account activity",
    "operating_region": "Indonesia",
    "data_period": "Jan-Dec 2026",
    "business_background": "Growth teams need cohort retention and historical contribution patterns by acquisition channel and product segment. This is descriptive, not predictive.",
    "workplace_request": "Define churn by closure or sustained inactivity under fixed project rules; calculate a historical net-contribution proxy and compare cohorts.",
    "business_problem": {
      "primary": "Customer value and churn discussion uses totals without cohort age, active status or observed contribution.",
      "questions": [
        "Which cohorts/channels retain better?",
        "Which segments show high observed contribution but high churn?",
        "How does cohort age limit comparisons?"
      ],
      "expected_decision": ""
    },
    "dataset_blueprint": {
      "sheets_or_tables": [
        {
          "table_name": "Customer_Accounts",
          "estimated_rows": 14000,
          "fields": [
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer ID",
              "example": "CUS-0001"
            },
            {
              "name": "Signup_Date",
              "type": "Date",
              "meaning": "Signup date",
              "example": "2026-01-03"
            },
            {
              "name": "Acquisition_Channel_ID",
              "type": "Text",
              "meaning": "Channel",
              "example": "CH-04"
            },
            {
              "name": "Product_Segment_ID",
              "type": "Text",
              "meaning": "Segment",
              "example": "SEG-02"
            },
            {
              "name": "Account_Status",
              "type": "Text",
              "meaning": "Status",
              "example": "Active"
            },
            {
              "name": "Closure_Date",
              "type": "Date",
              "meaning": "Closure date",
              "example": ""
            }
          ]
        },
        {
          "table_name": "Monthly_Activity",
          "estimated_rows": 42000,
          "fields": [
            {
              "name": "Activity_ID",
              "type": "Text",
              "meaning": "Activity ID",
              "example": "ACT-001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-0001"
            },
            {
              "name": "Activity_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Active_Days",
              "type": "Number",
              "meaning": "Active days",
              "example": "12"
            },
            {
              "name": "Transaction_Count",
              "type": "Number",
              "meaning": "Transactions",
              "example": "18"
            },
            {
              "name": "Service_Events",
              "type": "Number",
              "meaning": "Service events",
              "example": "2"
            }
          ]
        },
        {
          "table_name": "Contribution_Ledger",
          "estimated_rows": 26000,
          "fields": [
            {
              "name": "Contribution_ID",
              "type": "Text",
              "meaning": "Contribution ID",
              "example": "CON-001"
            },
            {
              "name": "Customer_ID",
              "type": "Text",
              "meaning": "Customer",
              "example": "CUS-0001"
            },
            {
              "name": "Contribution_Month",
              "type": "Date",
              "meaning": "Month",
              "example": "2026-01-01"
            },
            {
              "name": "Net_Fee_Contribution",
              "type": "Currency",
              "meaning": "Net fee contribution",
              "example": "8500"
            },
            {
              "name": "Service_Cost",
              "type": "Currency",
              "meaning": "Service cost",
              "example": "1200"
            }
          ]
        },
        {
          "table_name": "Channel_Master",
          "estimated_rows": 8,
          "fields": [
            {
              "name": "Acquisition_Channel_ID",
              "type": "Text",
              "meaning": "Channel",
              "example": "CH-04"
            },
            {
              "name": "Channel_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Partner"
            },
            {
              "name": "Channel_Group",
              "type": "Text",
              "meaning": "Group",
              "example": "Partner"
            }
          ]
        },
        {
          "table_name": "Product_Segment_Master",
          "estimated_rows": 6,
          "fields": [
            {
              "name": "Product_Segment_ID",
              "type": "Text",
              "meaning": "Segment",
              "example": "SEG-02"
            },
            {
              "name": "Segment_Name",
              "type": "Text",
              "meaning": "Name",
              "example": "Everyday Wallet"
            },
            {
              "name": "Segment_Group",
              "type": "Text",
              "meaning": "Group",
              "example": "Core"
            }
          ]
        }
      ],
      "relationships": [
        "Activity and contribution records map to Customer_ID. Channel and product segment map to master tables. Cohort month uses one explicit definition consistently."
      ],
      "grain_notes": ""
    },
    "controlled_data_quality_conditions": [
      "Missing activity months.",
      "Accounts closed during period.",
      "Partial cohort follow-up.",
      "Negative contribution can be valid."
    ],
    "task_requirements": [
      "Define cohort and churn rules.",
      "Aggregate activity and net contribution per customer.",
      "Classify churn/active/not-yet-observable.",
      "Build cohort retention matrix.",
      "Compare observed contribution by cohort/channel/segment.",
      "State limitations and identify retention opportunities."
    ],
    "excel_competencies": {
      "core": [
        "SUMIFS/COUNTIFS",
        "Nested IF/IFS",
        "INDEX/MATCH",
        "XLOOKUP",
        "PivotTable & Slicer"
      ],
      "supporting": [
        "IFERROR",
        "SUMPRODUCT",
        "Date logic",
        "Dynamic arrays"
      ],
      "optional_or_alternative": [
        "Predictive ML/forecasting not required"
      ],
      "associated_existing_modules": [
        {
          "module_id": "XL-01",
          "module_name": "XLOOKUP / VLOOKUP",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M05"
          ]
        },
        {
          "module_id": "XL-02",
          "module_name": "SUMIFS / COUNTIFS",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M03"
          ]
        },
        {
          "module_id": "XL-03",
          "module_name": "IF / IFS / IFERROR",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M04",
            "M09"
          ]
        },
        {
          "module_id": "XL-05",
          "module_name": "INDEX / MATCH (2-Way)",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M13"
          ]
        },
        {
          "module_id": "XL-06",
          "module_name": "PivotTable & Slicer",
          "relationship": "associated_learning_only_not_prerequisite",
          "mapped_catalog_modules": [
            "M12",
            "M18"
          ]
        }
      ]
    },
    "deliverables": [
      "Cohort retention workbook",
      "Historical contribution matrix",
      "Segment/channel summary",
      "Churn methodology note",
      "Retention opportunity list"
    ],
    "variation_recipes": [
      {
        "variation_id": "ADV-MKT-002-V01",
        "title": "Subscription Learning CLV Proxy Review",
        "fictional_profile": "Subscription learning platform",
        "changed_context": "Compare persistence and observed contribution by learning plan/channel.",
        "dataset_changes": "Replace digital finance segment with learning plans; contribution becomes subscription contribution less service cost.",
        "task_changes": "Build cohort retention and contribution proxy.",
        "preserved_learning_objectives": "Same cohort/churn/proxy logic.",
        "difficulty_equivalence": "No lifetime extrapolation."
      },
      {
        "variation_id": "ADV-MKT-002-V02",
        "title": "Prepaid Telecom Customer Retention Review",
        "fictional_profile": "Prepaid telecom provider",
        "changed_context": "Identify customer groups with declining usage and churn indicators.",
        "dataset_changes": "Replace account closure/activity definitions with line status and active usage days.",
        "task_changes": "Compare cohort retention and historical contribution by channel.",
        "preserved_learning_objectives": "Same descriptive cohort model.",
        "difficulty_equivalence": "No predictive churn or sensitive attributes."
      }
    ],
    "status": "DESIGN_BLUEPRINT_NOT_YET_DATASET_VALIDATED"
  }
];

// Deterministic FNV-1a 32-bit hash for client-side fingerprinting & PRNG seeding
function fnv1aHex(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0").toUpperCase();
}

function seededRng(seedStr: string): () => number {
  let s = parseInt(fnv1aHex(seedStr), 16) || 123456789;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Semantic fingerprint captures structural scenario identity (category, difficulty,
 * problem statement, table graph, fields, tasks, deliverables, core competencies,
 * and variation scope) — NOT just superficial company name or seed changes.
 */
export function computeSemanticFingerprint(
  bp: ScenarioBlueprint,
  variationId?: string | null
): string {
  const v = variationId
    ? bp.variation_recipes.find((x) => x.variation_id === variationId)
    : undefined;
  const payload = [
    bp.category,
    bp.difficulty,
    bp.business_problem.primary,
    bp.dataset_blueprint.sheets_or_tables
      .map((t) => t.table_name + ":" + t.fields.map((f) => f.name).join(","))
      .join("|"),
    bp.task_requirements.join("|"),
    bp.deliverables.join("|"),
    bp.excel_competencies.core.join(","),
    v ? v.variation_id + ":" + v.preserved_learning_objectives : "BASE",
  ].join("::");
  const h1 = fnv1aHex(payload);
  const h2 = fnv1aHex(payload.split("").reverse().join(""));
  return `SF-${h1}-${h2}`;
}

/**
 * Builds an auditable lineage manifest for a learner's scenario session instance.
 */
export function buildScenarioInstanceManifest(
  bp: ScenarioBlueprint,
  variationId: string | null,
  userSeed: string
): ScenarioInstanceManifest {
  const seedKey = `${userSeed}::${bp.project_id}::${variationId || "BASE"}::v${SCENARIO_LIBRARY_VERSION}`;
  const seedCode = fnv1aHex(seedKey);
  const fp = computeSemanticFingerprint(bp, variationId);
  return {
    instance_id: `${bp.project_id}-${variationId ? variationId.split("-").pop() : "BASE"}-${seedCode.slice(0, 6)}`,
    source_blueprint_id: bp.project_id,
    variation_id: variationId,
    generated_at_utc: new Date().toISOString(),
    semantic_fingerprint: fp,
    dataset_version: "synthetic-preview-v1.0",
    generation_seed: seedCode,
    rubric_version: `draft-${bp.difficulty.toLowerCase()}-v1.0`,
    release_status: SCENARIO_RELEASE_STATUS,
    data_is_synthetic: true,
  };
}

function csvCell(val: string | number): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

/**
 * Generates an Excel-ready UTF-8 BOM synthetic starter CSV matching the blueprint's
 * primary table schema. Clearly synthetic preview data — NOT a production-validated
 * multi-sheet XLSX workbook.
 */
export function generateScenarioCsvSample(
  bp: ScenarioBlueprint,
  variationId: string | null,
  userSeed: string,
  rowCount = 60
): { filename: string; csvContent: string; tableName: string; rowCount: number; seedCode: string } {
  const primaryTable = bp.dataset_blueprint.sheets_or_tables[0];
  const seedKey = `${userSeed}::${bp.project_id}::${variationId || "BASE"}`;
  const seedCode = fnv1aHex(seedKey);
  const rng = seededRng(seedKey);

  const fields = primaryTable?.fields ?? [];
  const header = fields.map((f) => csvCell(f.name)).join(",");
  const rows: string[] = [header];

  const statuses = ["Posted", "Posted", "Posted", "Completed", "Pending", "Cancelled"];
  const regions = ["Sumatra", "Java", "Kalimantan", "Sulawesi", "Bali-Nusra"];
  const channels = ["Modern Trade", "General Trade", "E-Commerce", "B2B Direct"];

  for (let r = 1; r <= rowCount; r++) {
    const vals = fields.map((fld) => {
      const nm = fld.name.toLowerCase();
      const tp = fld.type.toLowerCase();
      const ex = fld.example || "";

      // Controlled minor data-quality noise on ~5% rows
      const isBlankTest = r % 23 === 0 && (nm.includes("discount") || nm.includes("note") || nm.includes("reason"));
      if (isBlankTest) return "";

      if (nm.endsWith("_id") || nm === "id") {
        const prefixMatch = ex.match(/^[A-Z]{2,5}-/i);
        const prefix = prefixMatch ? prefixMatch[0].toUpperCase() : "ID-";
        const num = nm.includes("trans") || nm.includes("order") || nm.includes("ticket") || nm.includes("po")
          ? r
          : 1 + Math.floor(rng() * 18);
        return `${prefix}${String(num).padStart(5, "0")}`;
      }
      if (tp.includes("date")) {
        const month = 1 + Math.floor(rng() * 6);
        const day = 1 + Math.floor(rng() * 28);
        return `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      }
      if (tp.includes("percent") || nm.includes("pct") || nm.includes("rate")) {
        const pct = (Math.floor(rng() * 16) * 0.01).toFixed(2);
        return pct;
      }
      if (tp.includes("currency") || nm.includes("price") || nm.includes("amount") || nm.includes("cost") || nm.includes("budget") || nm.includes("salary") || nm.includes("revenue")) {
        const base = Number(ex.replace(/[^0-9.]/g, "")) || 50000;
        const factor = 0.65 + rng() * 0.9;
        return Math.round(base * factor);
      }
      if (tp.includes("number") || tp.includes("int") || nm.includes("qty") || nm.includes("quantity") || nm.includes("count") || nm.includes("hours") || nm.includes("days")) {
        const base = Number(ex.replace(/[^0-9.]/g, "")) || 10;
        return Math.max(1, Math.round(base * (0.4 + rng() * 1.6)));
      }
      if (nm.includes("status")) {
        return statuses[Math.floor(rng() * statuses.length)];
      }
      if (nm.includes("region")) {
        return regions[Math.floor(rng() * regions.length)];
      }
      if (nm.includes("channel")) {
        return channels[Math.floor(rng() * channels.length)];
      }
      if (nm.includes("name")) {
        return r % 19 === 0 ? `  ${ex || fld.name} ${1 + (r % 8)}  ` : `${ex || fld.name} ${1 + (r % 8)}`;
      }
      return ex || `${fld.name}_${1 + Math.floor(rng() * 5)}`;
    });
    rows.push(vals.map(csvCell).join(","));
  }

  const tag = variationId ? variationId : bp.project_id;
  const filename = `FUNCEL_SYNTHETIC_${tag}_${seedCode.slice(0, 6)}.csv`;
  const csvContent = "\uFEFF" + rows.join("\r\n");
  return {
    filename,
    csvContent,
    tableName: primaryTable?.table_name || "Main_Table",
    rowCount,
    seedCode,
  };
}
