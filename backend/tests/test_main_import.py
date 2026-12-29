import unittest


class MainImportTest(unittest.TestCase):
    def test_main_module_imports(self):
        import main
        self.assertTrue(hasattr(main, "app"))


if __name__ == "__main__":
    unittest.main()
