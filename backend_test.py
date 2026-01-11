import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class VapeStoreAPITester:
    def __init__(self, base_url="https://pod-ecom-complete.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.customer_token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test data
        self.test_customer_email = f"test_customer_{datetime.now().strftime('%H%M%S')}@test.com"
        self.test_admin_email = "admin@vapestore.com"
        self.test_password = "demo123"
        self.admin_password = "admin123"
        
        # Store created IDs for cleanup
        self.created_product_id = None
        self.created_order_id = None
        self.created_review_id = None

    def log_test(self, name: str, success: bool, details: str = ""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            status = "✅ PASS"
        else:
            status = "❌ FAIL"
        
        result = f"{status} - {name}"
        if details:
            result += f" | {details}"
        
        print(result)
        self.test_results.append({
            "name": name,
            "success": success,
            "details": details
        })
        return success

    def make_request(self, method: str, endpoint: str, data: Dict = None, token: str = None, expected_status: int = 200) -> tuple[bool, Dict]:
        """Make HTTP request and return success status and response"""
        url = f"{self.base_url}/{endpoint.lstrip('/')}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, {"error": f"Unsupported method: {method}"}

            success = response.status_code == expected_status
            
            try:
                response_data = response.json()
            except:
                response_data = {"status_code": response.status_code, "text": response.text}
            
            if not success:
                response_data["actual_status"] = response.status_code
                response_data["expected_status"] = expected_status
            
            return success, response_data

        except Exception as e:
            return False, {"error": str(e)}

    # ========== AUTHENTICATION TESTS ==========
    
    def test_customer_registration(self):
        """Test customer registration"""
        data = {
            "email": self.test_customer_email,
            "password": self.test_password,
            "name": "Test Customer"
        }
        
        success, response = self.make_request("POST", "/auth/register", data, expected_status=200)
        
        if success and "token" in response:
            self.customer_token = response["token"]
            return self.log_test("Customer Registration", True, f"Token received, user ID: {response.get('user', {}).get('id', 'N/A')}")
        else:
            return self.log_test("Customer Registration", False, f"Response: {response}")

    def test_customer_login(self):
        """Test customer login with demo credentials"""
        data = {
            "email": "demo@customer.com",
            "password": "demo123"
        }
        
        success, response = self.make_request("POST", "/auth/login", data, expected_status=200)
        
        if success and "token" in response:
            self.customer_token = response["token"]  # Use demo customer token
            return self.log_test("Customer Login (Demo)", True, f"Role: {response.get('user', {}).get('role', 'N/A')}")
        else:
            return self.log_test("Customer Login (Demo)", False, f"Response: {response}")

    def test_admin_login(self):
        """Test admin login"""
        data = {
            "email": self.test_admin_email,
            "password": self.admin_password
        }
        
        success, response = self.make_request("POST", "/auth/login", data, expected_status=200)
        
        if success and "token" in response:
            self.admin_token = response["token"]
            user_role = response.get('user', {}).get('role', 'N/A')
            return self.log_test("Admin Login", True, f"Role: {user_role}")
        else:
            return self.log_test("Admin Login", False, f"Response: {response}")

    def test_get_current_user(self):
        """Test get current user endpoint"""
        if not self.customer_token:
            return self.log_test("Get Current User", False, "No customer token available")
        
        success, response = self.make_request("GET", "/auth/me", token=self.customer_token)
        
        if success and "email" in response:
            return self.log_test("Get Current User", True, f"Email: {response.get('email', 'N/A')}")
        else:
            return self.log_test("Get Current User", False, f"Response: {response}")

    # ========== PRODUCTS TESTS ==========
    
    def test_get_all_products(self):
        """Test fetching all products"""
        success, response = self.make_request("GET", "/products")
        
        if success and isinstance(response, list):
            product_count = len(response)
            return self.log_test("Get All Products", True, f"Found {product_count} products")
        else:
            return self.log_test("Get All Products", False, f"Response: {response}")

    def test_get_products_by_category(self):
        """Test filtering products by category"""
        success, response = self.make_request("GET", "/products?category=device")
        
        if success and isinstance(response, list):
            device_count = len(response)
            return self.log_test("Get Products by Category", True, f"Found {device_count} device products")
        else:
            return self.log_test("Get Products by Category", False, f"Response: {response}")

    def test_search_products(self):
        """Test product search"""
        success, response = self.make_request("GET", "/products?search=vape")
        
        if success and isinstance(response, list):
            search_count = len(response)
            return self.log_test("Search Products", True, f"Found {search_count} products matching 'vape'")
        else:
            return self.log_test("Search Products", False, f"Response: {response}")

    def test_get_single_product(self):
        """Test fetching a single product"""
        # First get all products to get a valid ID
        success, products = self.make_request("GET", "/products")
        if not success or not products:
            return self.log_test("Get Single Product", False, "Could not fetch products list")
        
        product_id = products[0].get('id')
        if not product_id:
            return self.log_test("Get Single Product", False, "No product ID found")
        
        success, response = self.make_request("GET", f"/products/{product_id}")
        
        if success and "id" in response:
            return self.log_test("Get Single Product", True, f"Product: {response.get('name', 'N/A')}")
        else:
            return self.log_test("Get Single Product", False, f"Response: {response}")

    def test_admin_create_product(self):
        """Test admin creating a product"""
        if not self.admin_token:
            return self.log_test("Admin Create Product", False, "No admin token available")
        
        data = {
            "name": "Test Vape Device",
            "description": "A test vape device for API testing",
            "price": 99.99,
            "category": "device",
            "images": ["https://example.com/test-image.jpg"],
            "stock": 10
        }
        
        success, response = self.make_request("POST", "/products", data, self.admin_token, expected_status=200)
        
        if success and "id" in response:
            self.created_product_id = response["id"]
            return self.log_test("Admin Create Product", True, f"Created product ID: {self.created_product_id}")
        else:
            return self.log_test("Admin Create Product", False, f"Response: {response}")

    def test_admin_update_product(self):
        """Test admin updating a product"""
        if not self.admin_token or not self.created_product_id:
            return self.log_test("Admin Update Product", False, "No admin token or product ID available")
        
        data = {
            "name": "Updated Test Vape Device",
            "description": "An updated test vape device",
            "price": 89.99,
            "category": "device",
            "images": ["https://example.com/updated-image.jpg"],
            "stock": 15
        }
        
        success, response = self.make_request("PUT", f"/products/{self.created_product_id}", data, self.admin_token)
        
        if success and response.get("name") == "Updated Test Vape Device":
            return self.log_test("Admin Update Product", True, f"Updated product: {response.get('name')}")
        else:
            return self.log_test("Admin Update Product", False, f"Response: {response}")

    # ========== CART TESTS ==========
    
    def test_get_empty_cart(self):
        """Test getting empty cart"""
        if not self.customer_token:
            return self.log_test("Get Empty Cart", False, "No customer token available")
        
        success, response = self.make_request("GET", "/cart", token=self.customer_token)
        
        if success and isinstance(response, list):
            return self.log_test("Get Empty Cart", True, f"Cart has {len(response)} items")
        else:
            return self.log_test("Get Empty Cart", False, f"Response: {response}")

    def test_add_to_cart(self):
        """Test adding product to cart"""
        if not self.customer_token:
            return self.log_test("Add to Cart", False, "No customer token available")
        
        # Get a product ID first
        success, products = self.make_request("GET", "/products")
        if not success or not products:
            return self.log_test("Add to Cart", False, "Could not fetch products")
        
        product_id = products[0].get('id')
        data = {
            "product_id": product_id,
            "quantity": 2
        }
        
        success, response = self.make_request("POST", "/cart", data, self.customer_token)
        
        if success and "message" in response:
            return self.log_test("Add to Cart", True, f"Added product to cart: {response.get('message')}")
        else:
            return self.log_test("Add to Cart", False, f"Response: {response}")

    def test_get_cart_with_items(self):
        """Test getting cart with items"""
        if not self.customer_token:
            return self.log_test("Get Cart with Items", False, "No customer token available")
        
        success, response = self.make_request("GET", "/cart", token=self.customer_token)
        
        if success and isinstance(response, list) and len(response) > 0:
            return self.log_test("Get Cart with Items", True, f"Cart has {len(response)} items")
        else:
            return self.log_test("Get Cart with Items", False, f"Response: {response}")

    # ========== COUPON TESTS ==========
    
    def test_validate_valid_coupon(self):
        """Test validating a valid coupon"""
        data = {"code": "WELCOME10"}
        
        success, response = self.make_request("POST", "/coupons/validate", data)
        
        if success and "discount_percent" in response:
            return self.log_test("Validate Valid Coupon", True, f"Discount: {response.get('discount_percent')}%")
        else:
            return self.log_test("Validate Valid Coupon", False, f"Response: {response}")

    def test_validate_invalid_coupon(self):
        """Test validating an invalid coupon"""
        data = {"code": "INVALID123"}
        
        success, response = self.make_request("POST", "/coupons/validate", data, expected_status=404)
        
        if success:
            return self.log_test("Validate Invalid Coupon", True, "Correctly rejected invalid coupon")
        else:
            return self.log_test("Validate Invalid Coupon", False, f"Response: {response}")

    # ========== ORDER TESTS ==========
    
    def test_create_order(self):
        """Test creating an order"""
        if not self.customer_token:
            return self.log_test("Create Order", False, "No customer token available")
        
        # Get cart items first
        success, cart_items = self.make_request("GET", "/cart", token=self.customer_token)
        if not success or not cart_items:
            return self.log_test("Create Order", False, "No cart items available")
        
        # Create order from cart items
        order_items = []
        total = 0.0
        
        for item in cart_items:
            cart_item = item.get('cart_item', {})
            product = item.get('product', {})
            
            order_item = {
                "product_id": product.get('id'),
                "name": product.get('name'),
                "price": product.get('price'),
                "quantity": cart_item.get('quantity', 1)
            }
            order_items.append(order_item)
            total += product.get('price', 0) * cart_item.get('quantity', 1)
        
        data = {
            "items": order_items,
            "total": total,
            "coupon_code": "WELCOME10"
        }
        
        success, response = self.make_request("POST", "/orders", data, self.customer_token, expected_status=200)
        
        if success and "id" in response:
            self.created_order_id = response["id"]
            return self.log_test("Create Order", True, f"Order ID: {self.created_order_id}, Total: ${response.get('total', 0)}")
        else:
            return self.log_test("Create Order", False, f"Response: {response}")

    def test_get_orders(self):
        """Test getting user orders"""
        if not self.customer_token:
            return self.log_test("Get Orders", False, "No customer token available")
        
        success, response = self.make_request("GET", "/orders", token=self.customer_token)
        
        if success and isinstance(response, list):
            return self.log_test("Get Orders", True, f"Found {len(response)} orders")
        else:
            return self.log_test("Get Orders", False, f"Response: {response}")

    def test_get_single_order(self):
        """Test getting a single order"""
        if not self.customer_token or not self.created_order_id:
            return self.log_test("Get Single Order", False, "No customer token or order ID available")
        
        success, response = self.make_request("GET", f"/orders/{self.created_order_id}", token=self.customer_token)
        
        if success and "id" in response:
            return self.log_test("Get Single Order", True, f"Order status: {response.get('status', 'N/A')}")
        else:
            return self.log_test("Get Single Order", False, f"Response: {response}")

    # ========== PAYMENT TESTS ==========
    
    def test_create_checkout_session(self):
        """Test creating Stripe checkout session"""
        if not self.customer_token or not self.created_order_id:
            return self.log_test("Create Checkout Session", False, "No customer token or order ID available")
        
        params = f"origin_url=https://pod-ecom-complete.preview.emergentagent.com&order_id={self.created_order_id}"
        
        success, response = self.make_request("POST", f"/payments/checkout?{params}", token=self.customer_token)
        
        if success and "url" in response and "session_id" in response:
            return self.log_test("Create Checkout Session", True, f"Session ID: {response.get('session_id')}")
        else:
            return self.log_test("Create Checkout Session", False, f"Response: {response}")

    # ========== REVIEWS TESTS ==========
    
    def test_create_review(self):
        """Test creating a product review"""
        if not self.customer_token:
            return self.log_test("Create Review", False, "No customer token available")
        
        # Get a product ID first
        success, products = self.make_request("GET", "/products")
        if not success or not products:
            return self.log_test("Create Review", False, "Could not fetch products")
        
        product_id = products[0].get('id')
        data = {
            "product_id": product_id,
            "rating": 5,
            "comment": "Great product! Highly recommended."
        }
        
        success, response = self.make_request("POST", "/reviews", data, self.customer_token, expected_status=200)
        
        if success and "id" in response:
            self.created_review_id = response["id"]
            return self.log_test("Create Review", True, f"Review ID: {self.created_review_id}")
        else:
            return self.log_test("Create Review", False, f"Response: {response}")

    def test_get_product_reviews(self):
        """Test getting product reviews"""
        # Get a product ID first
        success, products = self.make_request("GET", "/products")
        if not success or not products:
            return self.log_test("Get Product Reviews", False, "Could not fetch products")
        
        product_id = products[0].get('id')
        success, response = self.make_request("GET", f"/reviews/{product_id}")
        
        if success and isinstance(response, list):
            return self.log_test("Get Product Reviews", True, f"Found {len(response)} reviews")
        else:
            return self.log_test("Get Product Reviews", False, f"Response: {response}")

    # ========== ADMIN TESTS ==========
    
    def test_admin_dashboard(self):
        """Test admin dashboard stats"""
        if not self.admin_token:
            return self.log_test("Admin Dashboard", False, "No admin token available")
        
        success, response = self.make_request("GET", "/admin/dashboard", token=self.admin_token)
        
        if success and "total_revenue" in response:
            stats = f"Revenue: ${response.get('total_revenue', 0)}, Orders: {response.get('total_orders', 0)}, Products: {response.get('total_products', 0)}"
            return self.log_test("Admin Dashboard", True, stats)
        else:
            return self.log_test("Admin Dashboard", False, f"Response: {response}")

    def test_admin_get_all_orders(self):
        """Test admin getting all orders"""
        if not self.admin_token:
            return self.log_test("Admin Get All Orders", False, "No admin token available")
        
        success, response = self.make_request("GET", "/admin/orders", token=self.admin_token)
        
        if success and isinstance(response, list):
            return self.log_test("Admin Get All Orders", True, f"Found {len(response)} orders")
        else:
            return self.log_test("Admin Get All Orders", False, f"Response: {response}")

    def test_admin_update_order_status(self):
        """Test admin updating order status"""
        if not self.admin_token or not self.created_order_id:
            return self.log_test("Admin Update Order Status", False, "No admin token or order ID available")
        
        params = f"status=processing&tracking_code=TEST123456"
        
        success, response = self.make_request("PUT", f"/admin/orders/{self.created_order_id}/status?{params}", token=self.admin_token)
        
        if success and "message" in response:
            return self.log_test("Admin Update Order Status", True, f"Updated to processing with tracking")
        else:
            return self.log_test("Admin Update Order Status", False, f"Response: {response}")

    # ========== SECURITY TESTS ==========
    
    def test_unauthorized_access(self):
        """Test that protected endpoints require authentication"""
        success, response = self.make_request("GET", "/cart", expected_status=401)
        
        if success:
            return self.log_test("Unauthorized Access Protection", True, "Correctly blocked unauthenticated request")
        else:
            return self.log_test("Unauthorized Access Protection", False, f"Response: {response}")

    def test_customer_admin_access(self):
        """Test that customers cannot access admin endpoints"""
        if not self.customer_token:
            return self.log_test("Customer Admin Access Block", False, "No customer token available")
        
        success, response = self.make_request("GET", "/admin/dashboard", token=self.customer_token, expected_status=403)
        
        if success:
            return self.log_test("Customer Admin Access Block", True, "Correctly blocked customer from admin endpoint")
        else:
            return self.log_test("Customer Admin Access Block", False, f"Response: {response}")

    # ========== CLEANUP ==========
    
    def cleanup(self):
        """Clean up test data"""
        cleanup_results = []
        
        # Delete test product
        if self.admin_token and self.created_product_id:
            success, response = self.make_request("DELETE", f"/products/{self.created_product_id}", token=self.admin_token)
            cleanup_results.append(f"Product cleanup: {'✅' if success else '❌'}")
        
        # Clear cart
        if self.customer_token:
            success, response = self.make_request("DELETE", "/cart", token=self.customer_token)
            cleanup_results.append(f"Cart cleanup: {'✅' if success else '❌'}")
        
        if cleanup_results:
            print(f"\n🧹 Cleanup: {', '.join(cleanup_results)}")

    # ========== MAIN TEST RUNNER ==========
    
    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting VapeStore API Tests...")
        print(f"📡 Base URL: {self.base_url}")
        print("=" * 80)
        
        # Authentication Tests
        print("\n🔐 AUTHENTICATION TESTS")
        self.test_customer_registration()
        self.test_customer_login()
        self.test_admin_login()
        self.test_get_current_user()
        
        # Products Tests
        print("\n📦 PRODUCTS TESTS")
        self.test_get_all_products()
        self.test_get_products_by_category()
        self.test_search_products()
        self.test_get_single_product()
        self.test_admin_create_product()
        self.test_admin_update_product()
        
        # Cart Tests
        print("\n🛒 CART TESTS")
        self.test_get_empty_cart()
        self.test_add_to_cart()
        self.test_get_cart_with_items()
        
        # Coupon Tests
        print("\n🎫 COUPON TESTS")
        self.test_validate_valid_coupon()
        self.test_validate_invalid_coupon()
        
        # Order Tests
        print("\n📋 ORDER TESTS")
        self.test_create_order()
        self.test_get_orders()
        self.test_get_single_order()
        
        # Payment Tests
        print("\n💳 PAYMENT TESTS")
        self.test_create_checkout_session()
        
        # Reviews Tests
        print("\n⭐ REVIEWS TESTS")
        self.test_create_review()
        self.test_get_product_reviews()
        
        # Admin Tests
        print("\n👑 ADMIN TESTS")
        self.test_admin_dashboard()
        self.test_admin_get_all_orders()
        self.test_admin_update_order_status()
        
        # Security Tests
        print("\n🔒 SECURITY TESTS")
        self.test_unauthorized_access()
        self.test_customer_admin_access()
        
        # Cleanup
        self.cleanup()
        
        # Results Summary
        print("\n" + "=" * 80)
        print(f"📊 TEST RESULTS: {self.tests_passed}/{self.tests_run} PASSED")
        
        failed_tests = [test for test in self.test_results if not test["success"]]
        if failed_tests:
            print(f"\n❌ FAILED TESTS ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"   • {test['name']}: {test['details']}")
        
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"\n🎯 Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = VapeStoreAPITester()
    
    try:
        success = tester.run_all_tests()
        return 0 if success else 1
    except KeyboardInterrupt:
        print("\n\n⚠️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n\n💥 Unexpected error: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())