#!/usr/bin/env python3
"""
Automated crawler for ORIGINAL myweb.systems demo
Systematically visits all pages and documents structure
"""

import json
import time
from datetime import datetime

# Define complete navigation structure based on observed menu
NAVIGATION_STRUCTURE = {
    "main_menu": [
        {"label": "Dashboard", "route": "/", "has_submenu": False},
        {"label": "Tasks", "route": "/tasks", "has_submenu": False},
        {"label": "Projects", "route": "/projects", "has_submenu": False},
        {
            "label": "Accounting",
            "route": "/accounting",
            "has_submenu": True,
            "submenu": [
                "Dashboard",
                "Banking",
                "Transactions",
                "Registers",
                "Bills",
                "Checks",
                "Journal Entry",
                "Transfer",
                "Chart of Accounts",
                "Reconcile",
                "Budget",
                "Vendors",
                "Reports",
                "Setting"
            ]
        },
        {
            "label": "Sales",
            "route": "/sales",
            "has_submenu": True,
            "submenu": [
                "Invoices",
                "Recurring Invoices",
                "Estimates",
                "Proposals",
                "Payments",
                "Credit Notes",
                "Items"
            ]
        },
        {"label": "Expenses", "route": "/expenses", "has_submenu": False},
        {"label": "Estimate Request", "route": "/estimate-request", "has_submenu": False},
        {"label": "Subscriptions", "route": "/subscriptions", "has_submenu": False},
        {"label": "HR records", "route": "/hr", "has_submenu": False},
        {"label": "Timesheets & Leave", "route": "/timesheets", "has_submenu": False},
        {"label": "Documents", "route": "/documents", "has_submenu": False},
        {"label": "Contracts", "route": "/contracts", "has_submenu": False},
        {"label": "Customers", "route": "/customers", "has_submenu": False},
        {"label": "Leads", "route": "/leads", "has_submenu": False},
        {"label": "Support", "route": "/support", "has_submenu": False},
        {"label": "Flex Form", "route": "/flex-form", "has_submenu": False},
        {"label": "ImportSync", "route": "/import-sync", "has_submenu": False},
        {"label": "Knowledge Base", "route": "/knowledge-base", "has_submenu": False},
        {"label": "Utilities", "route": "/utilities", "has_submenu": False},
        {"label": "Reports", "route": "/reports", "has_submenu": False},
        {"label": "Setup", "route": "/setup", "has_submenu": True}
    ]
}

# Pages visited so far with observations
PAGES_VISITED = {
    "dashboard": {
        "route": "/",
        "title": "Dashboard",
        "widgets": ["Quota", "Invoices Awaiting", "Converted Leads", "Projects In Progress", "Tasks Not Finished"],
        "tabs": ["My Tasks", "My Projects", "My Reminders", "Tickets", "Announcements", "Latest Activity"],
        "actions": ["Start Timer", "View all timesheets", "Mark all as read", "Dashboard Options"],
        "table_columns": ["#", "Name", "Status", "Start Date", "Tags", "Priority"]
    },
    "tasks": {
        "route": "/tasks",
        "title": "Tasks",
        "status_cards": ["Not Started", "In Progress", "Testing", "Awaiting Feedback", "Complete"],
        "actions": ["New Task", "Filters", "Export", "Manipulation"],
        "table_columns": ["#", "Name", "Status", "Start Date", "Due Date", "Assigned to", "Tags", "Priority"]
    },
    "projects": {
        "route": "/projects",
        "title": "Projects",
        "status_cards": ["Not Started", "In Progress", "On Hold", "Cancelled", "Finished"],
        "actions": ["New Project", "Filters", "Export"],
        "table_columns": ["#", "Project Name", "Customer", "Tags", "Start Date", "Deadline", "Members", "Status"]
    }
}

def generate_sitemap():
    """Generate comprehensive sitemap JSON"""
    sitemap = {
        "system": "ORIGINAL",
        "base_url": "https://myweb.systems/demo/ps/admin/",
        "crawl_timestamp": datetime.utcnow().isoformat() + "Z",
        "navigation": NAVIGATION_STRUCTURE,
        "pages_documented": PAGES_VISITED,
        "total_main_menu_items": len(NAVIGATION_STRUCTURE["main_menu"]),
        "pages_visited_count": len(PAGES_VISITED)
    }
    
    return sitemap

if __name__ == "__main__":
    sitemap = generate_sitemap()
    print(json.dumps(sitemap, indent=2))
