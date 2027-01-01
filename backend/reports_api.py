from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query, Response

from firebase_config import db
from security import require_owner


router = APIRouter(prefix="/api/reports")

IST = timezone(timedelta(hours=5, minutes=30))


# CONVERT FIRESTORE DATE TO MILLISECONDS

def timestamp_ms(value):

    if isinstance(value, datetime):
        return int(value.timestamp() * 1000)

    try:
        number = int(value)

        return number if number > 0 else None

    except (TypeError, ValueError, OverflowError):
        return None


# MONTHLY SALES REPORT API

@router.get("/monthly")
def monthly_report(
    response: Response,
    month: str = Query(pattern=r"^20\d{2}-(0[1-9]|1[0-2])$"),
    user=Depends(require_owner)
):

    response.headers["Cache-Control"] = "no-store"

    year, month_number = map(int, month.split("-"))


    # CALCULATE MONTHLY DATE RANGE IN IST

    start_date = datetime(
        year, month_number, 1, tzinfo=IST
    )

    if month_number == 12:

        end_date = datetime(
            year + 1, 1, 1, tzinfo=IST
        )

    else:

        end_date = datetime(
            year, month_number + 1, 1, tzinfo=IST
        )


    start_ms = int(start_date.timestamp() * 1000)
    end_ms = int(end_date.timestamp() * 1000)


    # READ EXISTING STOCK RECORDS

    stock_map = {}

    for document in db.collection("available_stock").stream():

        data = document.to_dict()

        serial = str(
            data.get("serialNumber") or ""
        ).strip().upper()

        status = str(
            data.get("status") or ""
        ).strip().lower()

        if serial and status == "sold":

            stock_map[serial] = (
                None if serial in stock_map else data
            )


    # READ SALES RECORDS

    monthly_sales = []

    undated_sales = 0

    total_sold = 0


    for document in db.collection("sold_stock").stream():

        sale = document.to_dict()

        serial = str(
            sale.get("serialNumber") or ""
        ).strip().upper()

        sold_at = timestamp_ms(sale.get("soldAt"))


        # RECOVER OLDER MISSING SALE DATES

        if sold_at is None:

            stock_details = stock_map.get(serial) or {}

            sold_at = timestamp_ms(
                stock_details.get("soldAt")
            )


        if sold_at is None:

            undated_sales += 1

            continue


        # FILTER SALES BY MONTH

        if start_ms <= sold_at < end_ms:

            quantity = sale.get("quantity")

            if type(quantity) is not int or quantity < 1:
                quantity = 1

            monthly_sales.append({

                "productName": sale.get("productName"),
                "serialNumber": sale.get("serialNumber"),
                "hp": sale.get("hp"),
                "stages": sale.get("stages"),
                "phase": sale.get("phase"),
                "installationDepth": sale.get("installationDepth"),
                "deliveryHead": sale.get("deliveryHead"),
                "customerName": sale.get("customerName"),
                "customerMobile": sale.get("customerMobile"),
                "sellingPrice": sale.get("sellingPrice"),
                "quantity": quantity,
                "soldAt": sold_at,
                "status": "Sold"

            })

            total_sold += quantity


    # SORT NEWEST SALES FIRST

    monthly_sales.sort(
        key=lambda sale: sale["soldAt"],
        reverse=True
    )


    # RETURN COMPLETE REPORT

    return {

        "month": month,
        "soldCount": total_sold,
        "transactionCount": len(monthly_sales),
        "undatedSales": undated_sales,
        "sales": monthly_sales

    }