INSERT INTO categories (name, description)
VALUES
    ('Notebooks', 'Computadores portáteis para estudo, trabalho e jogos.'),
    ('Smartphones', 'Celulares e acessórios para uso diário.'),
    ('Monitores', 'Telas para produtividade, jogos e design.'),
    ('Periféricos', 'Teclados, mouses, webcams e headsets.'),
    ('Armazenamento', 'SSDs, HDs externos e cartões de memória.'),
    ('Redes', 'Roteadores, switches e adaptadores.'),
    ('Componentes', 'Peças para montagem e melhoria de computadores.'),
    ('Impressoras', 'Impressoras e suprimentos.')
ON CONFLICT (name) DO NOTHING;

/*
O seed usa generate_series para criar uma massa grande sem depender de código
externo. A distribuição não tenta ser perfeita; ela existe para deixar os
planos de execução interessantes o bastante para estudo.
*/
INSERT INTO products (
    name,
    description,
    sku,
    category_id,
    price,
    stock,
    active,
    latitude,
    longitude,
    location,
    created_at,
    updated_at
)
SELECT
    CASE (series_number % 8)
        WHEN 0 THEN 'Notebook gamer ' || series_number
        WHEN 1 THEN 'Smartphone premium ' || series_number
        WHEN 2 THEN 'Monitor ultrawide ' || series_number
        WHEN 3 THEN 'Teclado mecanico ' || series_number
        WHEN 4 THEN 'SSD NVMe ' || series_number
        WHEN 5 THEN 'Roteador mesh ' || series_number
        WHEN 6 THEN 'Placa de video ' || series_number
        ELSE 'Impressora laser ' || series_number
    END,
    CASE (series_number % 5)
        WHEN 0 THEN 'Produto indicado para notebook gamer, alta performance e produtividade.'
        WHEN 1 THEN 'Produto popular para escritorio, estudo remoto e uso diario.'
        WHEN 2 THEN 'Opcao com bom custo beneficio para pequenas empresas.'
        WHEN 3 THEN 'Item recomendado para quem precisa de desempenho e confiabilidade.'
        ELSE 'Produto versatil para catalogo, comparacao de preco e busca textual.'
    END,
    'SKU-' || LPAD(series_number::TEXT, 6, '0'),
    ((series_number - 1) % 8) + 1,
    ROUND((50 + random() * 9950)::NUMERIC, 2),
    (random() * 500)::INTEGER,
    series_number % 10 <> 0,
    ROUND((-23.700000 + random() * 0.500000)::NUMERIC, 6),
    ROUND((-46.800000 + random() * 0.500000)::NUMERIC, 6),
    ST_SetSRID(
        ST_MakePoint(
            -46.800000 + random() * 0.500000,
            -23.700000 + random() * 0.500000
        ),
        4326
    )::geography,
    NOW() - (series_number || ' minutes')::INTERVAL,
    NOW() - (series_number || ' minutes')::INTERVAL
FROM generate_series(1, 100000) AS series_number
ON CONFLICT (sku) DO NOTHING;
