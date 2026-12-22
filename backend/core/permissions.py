from rest_framework.permissions import BasePermission


class HasRole(BasePermission):
    allowed_roles = ()

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_superuser or request.user.role in self.allowed_roles)
        )


class IsSuperAdmin(HasRole):
    allowed_roles = ('SUPER_ADMIN',)


class IsCafeOwnerOrManager(HasRole):
    allowed_roles = ('SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER')


class IsCashier(HasRole):
    allowed_roles = ('SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER', 'CASHIER')


class IsKitchenStaff(HasRole):
    allowed_roles = ('SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER', 'KITCHEN_STAFF')


class IsStaffMember(HasRole):
    allowed_roles = ('SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER', 'CASHIER', 'KITCHEN_STAFF')
