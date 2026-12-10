import categoria1 from "../assets/categoria1.webp";
import categoria2 from "../assets/categoria2.webp";
import categoria3 from "../assets/categoria3.webp";
import categoria4 from "../assets/categoria4.webp";
import categoria5 from "../assets/categoria5.webp";
import categoria6 from "../assets/categoria6.webp";

const CATEGORIAS = [
    {
        img: categoria1,
        width: 640,
        height: 640,
        alt: "Artes Plásticas",
        titulo: "Artes Plasticas",
        descripcion: "Pinturas, Esculturas, Dibujo, Grabado, etc.",
        lazy: false,
    },
    {
        img: categoria2,
        width: 640,
        height: 427,
        alt: "Artes Musicales",
        titulo: "Artes Musicales",
        descripcion: "Trabajos musicales independientes, Composiciones y Construccion de samples.",
        lazy: false,
    },
    {
        img: categoria3,
        width: 640,
        height: 427,
        alt: "Artes Danzarias",
        titulo: "Artes Danzarias",
        descripcion: "Coreografias basadas en hip hop, breaking, locking, popping, house, dancehall y waacking.",
        lazy: false,
    },
    {
        img: categoria4,
        width: 640,
        height: 427,
        alt: "Artes Urbanas",
        titulo: "Artes Urbanas",
        descripcion: "Trabajos que toman el espacio público como lienzo.",
        lazy: true,
    },
    {
        img: categoria5,
        width: 640,
        height: 360,
        alt: "Artes Digitales y Multimedia",
        titulo: "Artes Digitales y Multimedia",
        descripcion: "Trabajos Utilizan herramientas informáticas, software y dispositivos digitales como el medio principal de creación y difusión.",
        lazy: true,
    },
    {
        img: categoria6,
        width: 640,
        height: 362,
        alt: "Artes Audiovisuales",
        titulo: "Artes Audiovisuales",
        descripcion: "Es la categoría que combina el sonido y la vista de manera sincrónica para crear experiencias narrativas o expresivas.",
        lazy: true,
    },
];

function Categorias() {
    return (
        <section className="py-6 px-4 max-w-7xl mx-auto">
            <h2 className="text-cyan-600 text-3xl font-bold mb-6 text-center">Categorias</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {CATEGORIAS.map((cat, idx) => (
                    <div
                        key={cat.titulo}
                        className="bg-white rounded-2xl shadow p-4 cursor-pointer hover:shadow-md transition relative flex flex-col h-full justify-between"
                    >
                        <img
                            src={cat.img}
                            alt={cat.alt}
                            width={cat.width}
                            height={cat.height}
                            loading={cat.lazy ? "lazy" : "eager"}
                            fetchPriority={idx === 0 ? "high" : undefined}
                            decoding="async"
                            className="w-full h-52 object-cover rounded-lg"
                        />
                        <h3 className="py-3 font-medium text-center">{cat.titulo}</h3>
                        <p className="text-center px-2">{cat.descripcion}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default Categorias;
