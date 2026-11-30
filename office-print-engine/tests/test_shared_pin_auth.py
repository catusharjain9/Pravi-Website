import unittest
from unittest.mock import patch

from app import auth

class SharedPinTests(unittest.TestCase):
    def setUp(self):
        self.user_patch = patch.object(auth.settings, 'users', {'admin': 'legacy-password-hash'})
        self.hash_patch = patch.object(auth.settings, 'shared_pin_hash', auth.settings.shared_pin_hash)
        self.user_patch.start()
        self.hash_patch.start()

    def tearDown(self):
        patch.stopall()

    def test_shared_pin_authenticates_as_internal_admin(self):
        from app.config import hash_password
        digest = hash_password('4826')
        with patch.object(auth.settings, 'shared_pin_hash', digest):
            self.assertEqual(auth.check_shared_pin('4826'), 'admin')

    def test_wrong_or_non_four_digit_pin_is_rejected(self):
        from app.config import hash_password
        digest = hash_password('4826')
        with patch.object(auth.settings, 'shared_pin_hash', digest):
            self.assertIsNone(auth.check_shared_pin('1234'))
            self.assertIsNone(auth.check_shared_pin('482'))
            self.assertIsNone(auth.check_shared_pin('12a4'))

    def test_missing_internal_user_is_rejected(self):
        from app.config import hash_password
        digest = hash_password('4826')
        with patch.object(auth.settings, 'shared_pin_hash', digest), patch.object(auth.settings, 'users', {}):
            self.assertIsNone(auth.check_shared_pin('4826'))

if __name__ == '__main__':
    unittest.main()
