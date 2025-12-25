
import React, { useState } from 'react';
import BreedDetail from './BreedDetail';

const BreedWiki: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedBreed, setSelectedBreed] = useState<string | null>(null);
  
  const categories = [
    { 
      name: "Cattle", 
      breeds: [
        "Holstein", "Angus", "Jersey", "Hereford", "Brahman", "Guernsey", "Ayrshire", 
        "Charolais", "Simmental", "Limousin", "Texas Longhorn", "Highland", "Wagyu", 
        "Gelbvieh", "Maine-Anjou", "Shorthorn", "Belted Galloway", "Brahman"
      ] 
    },
    { 
      name: "Goats", 
      breeds: [
        "Boer", "Alpine", "Nubian", "Saanen", "Pygmy", "Toggenburg", "LaMancha", 
        "Kiko", "Spanish", "Angora", "Nigerian Dwarf", "Oberhasli", "Myotonic (Fainting)", "Savanna"
      ] 
    },
    { 
      name: "Sheep", 
      breeds: [
        "Merino", "Dorper", "Suffolk", "Hampshire", "Katahdin", "Lincoln", "Southdown", 
        "Rambouillet", "Jacob", "Cheviot", "Texel", "Icelandic", "Corriedale", "Barbados Blackbelly"
      ] 
    },
    { 
      name: "Chicken", 
      breeds: [
        "Rhode Island Red", "Leghorn", "Plymouth Rock", "Sussex", "Orpington", "Brahma", 
        "Marans", "Silkies", "Wyandotte", "Australorp", "Ameraucana", "Easter Egger", 
        "Cochin", "Jersey Giant", "Cornish Cross", "Barnevelder"
      ] 
    },
    { 
      name: "Swine (Pigs)", 
      breeds: [
        "Berkshire", "Duroc", "Hampshire", "Landrace", "Yorkshire", "Tamworth", 
        "Mangalica", "Pietrain", "Poland China", "Chester White", "Meishan", "Kunekune", "Large Black"
      ] 
    },
    { 
      name: "Equine (Horses & Donkeys)", 
      breeds: [
        "Quarter Horse", "Thoroughbred", "Arabian", "Appaloosa", "Morgan", "Clydesdale", 
        "Percheron", "Paint", "Standardbred", "Belgian Draft", "Friesian", "Shetland Pony", 
        "Haflinger", "Mammoth Jackstock", "Standard Donkey"
      ] 
    },
    {
      name: "Livestock Guardians & Working Dogs",
      breeds: [
        "Great Pyrenees", "Anatolian Shepherd", "Akbash", "Maremma Sheepdog", 
        "Kangal", "Border Collie", "Australian Shepherd", "German Shepherd", 
        "Blue Heeler (ACD)", "English Shepherd", "Bernese Mountain Dog"
      ]
    },
    {
      name: "Poultry (Other)",
      breeds: [
        "Broad Breasted White Turkey", "Heritage Bronze Turkey", "Bourbon Red Turkey",
        "Peking Duck", "Muscovy Duck", "Khaki Campbell", "Indian Runner Duck",
        "Emden Goose", "Toulouse Goose", "African Goose", "Helmeted Guineafowl"
      ]
    },
    {
      name: "Rabbits",
      breeds: [
        "New Zealand White", "Californian", "Flemish Giant", "Rex", "Angora", 
        "Dutch", "Mini Lop", "Checkered Giant", "Chinchilla Rabbit", "Champagne d'Argent"
      ]
    }
  ];

  if (selectedBreed) {
    return <BreedDetail breedName={selectedBreed} onBack={() => setSelectedBreed(null)} />;
  }

  return (
    <div className="space-y-8 pb-10 animate-fadeIn">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-olive-900">Global Breed Encyclopedia</h1>
        <p className="text-stone-600">A comprehensive directory of domestic animals and livestock from around the world.</p>
      </div>

      <div className="relative max-w-lg mx-auto">
        <input 
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search for any breed..."
          className="w-full px-12 py-4 rounded-full bg-white border border-stone-200 shadow-sm focus:ring-2 focus:ring-olive-500 focus:outline-none transition-all"
        />
        <svg className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {categories.map((cat, i) => {
          const filteredBreeds = cat.breeds.filter(b => b.toLowerCase().includes(search.toLowerCase()));
          if (search && filteredBreeds.length === 0) return null;

          return (
            <div key={i} className="bg-white rounded-3xl p-6 border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-xl font-bold text-olive-800 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-olive-500 rounded-full"></span>
                {cat.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {filteredBreeds.map((breed, j) => (
                  <button 
                    key={j}
                    onClick={() => setSelectedBreed(breed)}
                    className="px-4 py-2 bg-stone-50 hover:bg-olive-700 hover:text-white border border-stone-200 rounded-2xl text-sm font-medium transition-all group flex items-center gap-2"
                  >
                    {breed}
                    <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-olive-50 p-8 rounded-3xl border border-dashed border-olive-200 text-center">
        <h4 className="font-bold text-olive-800 mb-2">Can't find a specific variety?</h4>
        <p className="text-sm text-stone-600 mb-4">Our AI knows thousands of rare and heritage breeds. Try searching or use the Breed Scanner for visual identification.</p>
        <button 
          onClick={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            // Manual navigation trigger for Scanner tab
            const event = new CustomEvent('navigate', { detail: 'scanner' });
            window.dispatchEvent(event);
          }}
          className="bg-olive-700 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-olive-800 transition-colors"
        >
          Identify Breed via Camera
        </button>
      </div>
    </div>
  );
};

export default BreedWiki;
