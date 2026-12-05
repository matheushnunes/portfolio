import { useState, useEffect } from 'react';
//importa todas as imagens possíveis
const allImageModules = import.meta.glob('../assets/images/**/*.{png,PNG,jpg,JPG,jpeg,JPEG,svg,SVG}');

const allImages = import.meta.glob('../assets/images/**/*.{png,PNG,jpg,JPG,jpeg,JPEG,svg,SVG}', {
    eager: true,
    import: 'default'
})

const ImageGallery = ({ imageSize, imagePath }) => {
    const [images, setImages] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const closeModal = () => setIsModalOpen(false);

    useEffect(() => {
        const loadImages = async () => {
            try {
                //Filtra apenas as que correspondem ao caminho desejado
                const filteredPaths = Object.keys(allImageModules).filter(path =>
                    path.includes(`/${imagePath}/${imageSize}/`)
                );

                //Carrega cada imagem filtrada
                const loadedImages = await Promise.all(
                    filteredPaths.map(async (path) => {
                        const module = await allImageModules[path]();
                        return module.default;
                    })
                );

                setImages(loadedImages);
                setIsLoading(false);
            } catch (error) {
                console.error('Erro ao carregar imagens:', error);
                setIsLoading(false);
            }
        };

        if (images.length > 1) {
            setCurrentIndex(1)
        }

        loadImages();
    }, [imagePath, imageSize]);



    if (isLoading) return <div>Carregando imagens...</div>;
    if (images.length === 0) return <div></div>;

    return (
        <div className="gallery">
            <img
                src={images[currentIndex]}
                alt={`Imagem ${currentIndex + 1}`}
            />
            <button className='btn-fullscreen' onClick={() => setIsModalOpen(true)}>
                <img src={allImages[`../assets/images/fullscreen.svg`]}/>
            </button>
            <div className="controls">
                <button className='btn-back-image'
                    onClick={() => setCurrentIndex(prev =>
                        (prev - 1 + images.length) % images.length
                    )}
                >
                    <img src={allImages[`../assets/images/arrow.svg`]} alt="seta para esquerda" />
                </button>
                <button className='btn-next-image'
                    onClick={() => setCurrentIndex(prev =>
                        (prev + 1) % images.length
                    )}
                >
                    <img src={allImages[`../assets/images/arrow.svg`]} alt="seta para direita" className='rotate' />
                </button>
            </div>
            {isModalOpen && (
                <div className="modal" onClick={closeModal}>
                    <div className="popup-image" onClick={(e) => e.stopPropagation()}>
                        <button onClick={closeModal} className='btn-exit-fullscreen'>
                            <img src={allImages[`../assets/images/fullscreen_exit.svg`]} alt="" />
                        </button>
                        <div className="container-image-and-btns">
                            <button
                                className='btn-back-image btn-modal'
                                onClick={() => setCurrentIndex(prev =>
                                    (prev - 1 + images.length) % images.length
                                )}
                            >
                                <img src={allImages[`../assets/images/arrow.svg`]} alt="seta para esquerda" />
                            </button>
                            <img
                                src={images[currentIndex]}
                                alt={`Imagem ${currentIndex + 1}`}
                                className='img-modal'
                            />
                            <button
                                className='btn-next-image btn-modal'
                                onClick={() => setCurrentIndex(prev =>
                                    (prev + 1) % images.length
                                )}
                            >
                                <img src={allImages[`../assets/images/arrow.svg`]} alt="seta para direita" className='rotate' />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageGallery;
