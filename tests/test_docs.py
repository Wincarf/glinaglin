import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FACILITADOR = ROOT / 'docs' / 'facilitador'


def read_doc(name):
    path = FACILITADOR / name
    if not path.exists():
        raise AssertionError(f'arquivo ausente: {name}')
    return path.read_text(encoding='utf-8').lower()


class FacilitatorDocsTest(unittest.TestCase):
    def test_glossario_covers_five_concepts_with_required_fields(self):
        content = read_doc('glossario.md')
        for concept in ['cota', 'tokenização', 'carteira', 'registro', 'risco']:
            self.assertIn(concept, content)
        for field in ['termo', 'explicação', 'analogia', 'limite da analogia', 'fonte']:
            self.assertGreaterEqual(content.count(field), 5, field)

    def test_cartoes_include_required_scenarios_and_simulation_label(self):
        content = read_doc('cartoes-cenario.md')
        for required in ['ativo sobe e dólar cai', 'ativo cai e dólar sobe', 'resgate antes do prazo', 'simulação']:
            self.assertIn(required, content)

    def test_roteiro_includes_learning_test_structure(self):
        content = read_doc('roteiro-teste.md')
        for required in ['antes/depois', 'tempo', 'dificuldade', 'ajuste']:
            self.assertIn(required, content)

    def test_readme_links_to_deployed_game(self):
        content = (ROOT / 'README.md').read_text(encoding='utf-8')
        self.assertIn('https://glinaglin.netlify.app/', content)
        self.assertIn('Jogar agora', content)

    def test_security_notes_cover_static_threat_model_and_headers(self):
        content = (ROOT / 'docs' / 'security.md').read_text(encoding='utf-8').lower()
        for required in ['content security policy', 'xss', 'localstorage', 'sem backend', 'frame-ancestors', 'simulação']:
            self.assertIn(required, content)

    def test_ficha_is_anonymous_and_has_required_fields(self):
        content = read_doc('ficha-participante.md')
        for required in ['código p01', 'respostas antes/depois', 'dificuldade observada', 'ajuste feito']:
            self.assertIn(required, content)


if __name__ == '__main__':
    unittest.main()
