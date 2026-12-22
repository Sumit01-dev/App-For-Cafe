from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from apps.cafe.models import CafeSettings, CafeTable
from apps.menu.models import Category, Product, ProductAddon, ProductVariant
from apps.orders.models import Coupon

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed realistic development data for CafeOS'

    def handle(self, *args, **options):
        CafeSettings.objects.get_or_create(
            id=1,
            defaults={
                'name': 'CafeOS Roastery',
                'tagline': 'Specialty Coffee, Artisanal Bakes & Kitchen',
                'address': '42 MG Road, Indiranagar, Bengaluru',
                'phone': '+91 98765 43210',
                'email': 'hello@cafeos.in',
                'currency_symbol': '₹',
                'tax_rate': 5.00,
                'is_open': True,
            },
        )

        # Users
        users = [
            ('owner@cafeos.in', 'owner', User.Role.CAFE_OWNER, 'owner123'),
            ('kitchen@cafeos.in', 'kitchen', User.Role.KITCHEN_STAFF, 'kitchen123'),
            ('cashier@cafeos.in', 'cashier', User.Role.CASHIER, 'cashier123'),
            ('customer@cafeos.in', 'customer', User.Role.CUSTOMER, 'customer123'),
        ]
        for email, username, role, pwd in users:
            if not User.objects.filter(email=email).exists():
                u = User(email=email, username=username, role=role)
                u.set_password(pwd)
                u.save()

        # Tables
        for num in ['T1', 'T2', 'T3', 'T4', 'T5', 'T6']:
            CafeTable.objects.get_or_create(table_number=num, defaults={'capacity': 4})

        # Categories & Products
        cats = [
            ('Espresso & Coffee', 'espresso-coffee', 1, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600'),
            ('Cold Brews & Iced', 'cold-brews-iced', 2, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600'),
            ('Artisanal Bakery', 'artisanal-bakery', 3, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600'),
            ('All-Day Kitchen', 'all-day-kitchen', 4, 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600'),
            ('Burgers & Sandwiches', 'burgers-sandwiches', 5, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600'),
            ('Desserts', 'desserts', 6, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600'),
        ]
        cat_objs = {}
        for name, slug, order, img in cats:
            c, _ = Category.objects.get_or_create(slug=slug, defaults={'name': name, 'display_order': order, 'image_url': img})
            cat_objs[slug] = c

        products = [
            ('espresso-coffee', 'Flat White', 'flat-white', 220, True, True, 'Velvety microfoam poured over a double ristretto shot.', 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?w=600'),
            ('espresso-coffee', 'Caramel Macchiato', 'caramel-macchiato', 260, True, True, 'Espresso layered with steamed milk and house-made salted caramel.', 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=600'),
            ('cold-brews-iced', 'Signature Cold Brew', 'signature-cold-brew', 240, True, True, '18-hour slow-steeped single-origin Arabica over crystal ice.', 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600'),
            ('cold-brews-iced', 'Iced Matcha Latte', 'iced-matcha-latte', 280, True, False, 'Ceremonial-grade Uji matcha whisked with chilled oat milk.', 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600'),
            ('artisanal-bakery', 'Butter Croissant', 'butter-croissant', 180, True, True, 'Flaky, golden-brown French butter croissant baked fresh every morning.', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600'),
            ('all-day-kitchen', 'Avocado Sourdough Toast', 'avocado-sourdough-toast', 340, True, True, 'Smashed avocado, chili flakes, poached egg & microgreens on sourdough.', 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=600'),
            ('burgers-sandwiches', 'Truffle Brioche Burger', 'truffle-brioche-burger', 390, False, True, 'Juicy grilled patty, caramelized onions, aged cheddar & truffle mayo.', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600'),
            ('burgers-sandwiches', 'Pesto Caprese Panini', 'pesto-caprese-panini', 290, True, False, 'Fresh mozzarella, heirloom tomatoes & basil pesto pressed on ciabatta.', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600'),
            ('all-day-kitchen', 'Creamy Alfredo Penne', 'creamy-alfredo-penne', 360, True, False, 'Al dente penne tossed in parmesan cream sauce with garlic herb bread.', 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=600'),
            ('desserts', 'Belgian Dark Chocolate Cake', 'belgian-dark-chocolate-cake', 250, True, True, 'Rich triple-layer Belgian dark chocolate ganache cake.', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600'),
            ('desserts', 'Classic Tiramisu', 'classic-tiramisu', 270, True, True, 'Espresso-soaked ladyfingers layered with mascarpone cream & cocoa.', 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600'),
        ]
        for cat_slug, name, slug, price, is_veg, is_featured, desc, img in products:
            p, created = Product.objects.get_or_create(
                slug=slug,
                defaults={
                    'category': cat_objs[cat_slug],
                    'name': name,
                    'base_price': price,
                    'is_veg': is_veg,
                    'is_featured': is_featured,
                    'description': desc,
                    'image_url': img,
                },
            )
            if created and cat_slug in ('espresso-coffee', 'cold-brews-iced'):
                ProductVariant.objects.create(product=p, name='Regular', price_delta=0)
                ProductVariant.objects.create(product=p, name='Large', price_delta=50)
                ProductAddon.objects.create(product=p, name='Extra Espresso Shot', price=45)
                ProductAddon.objects.create(product=p, name='Oat Milk', price=60)

        Coupon.objects.get_or_create(
            code='CAFE10',
            defaults={'discount_type': Coupon.DiscountType.PERCENTAGE, 'discount_value': 10, 'min_order_amount': 200},
        )
        self.stdout.write(self.style.SUCCESS('CafeOS seed data created successfully.'))
