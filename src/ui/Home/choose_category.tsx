import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import AppBar from '@/components/AppBar';
import { useDBController } from '@/services/db_controller';
import { showSnackbar } from '@/stores/snackbar';
import { CategoryType } from '@/utils/buttons';
import { CustomButton } from '@/utils/custom_button';

const DEFAULT_COLOR = '#54BAAE'; // Color(0xFF54BAAE)
const SELECTED_COLOR = '#4CAF50'; // Colors.green

const defaultColors = (): string[] => Array.from({ length: 7 }, () => DEFAULT_COLOR);

const CATEGORIES: { categoryType: string; collection: string }[] = [
  { categoryType: 'Sports and Games', collection: 'KBC-Category-SportsAndGames' },
  { categoryType: 'Books and Authors', collection: 'KBC-Category-BooksAndAuthors' },
  { categoryType: 'Science and Technology', collection: 'KBC-Category-ScienceAndTechnology' },
  { categoryType: 'Entertainment', collection: 'KBC-Category-Entertainment' },
  { categoryType: 'Religion, Culture and Mythology', collection: 'KBC-Category-ReligionCultureAndMythology' },
  { categoryType: 'Business', collection: 'KBC-Category-Business' },
  { categoryType: 'Heritage and History', collection: 'KBC-Category-HeritageAndHistory' },
];

export default function ChooseCategory() {
  const navigate = useNavigate();
  const [categoryColor, setCategoryColor] = useState<string[]>(defaultColors);
  const initialized = useRef(false);
  const playTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // initState: reset to all categories ("KBC"), reload and shuffle. Guarded so StrictMode does not fetch twice.
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const dbController = useDBController.getState();
    dbController.setCategory('KBC');
    dbController.onInit();
    dbController.shuffle(useDBController.getState().questions);
  }, []);

  // The Flutter Timer fails once the page is gone (its context is no longer mounted), so cancel it on unmount.
  useEffect(() => () => clearTimeout(playTimer.current), []);

  const selectCategory = (categoryType: string, categoryNumber: number) => {
    const colors = defaultColors();
    colors[categoryNumber] = SELECTED_COLOR;

    const dbController = useDBController.getState();
    dbController.setCategory(categoryType);
    dbController.onInit();
    setCategoryColor(colors);
    console.log('Category: ' + categoryType);
  };

  const play = () => {
    const category = useDBController.getState().category;
    let cat = category != 'KBC' ? category.substring(13) : category;
    if (category == 'KBC') cat = 'All Categories';
    showSnackbar(`Category: ${cat}`, 'Loading questions...');
    clearTimeout(playTimer.current);
    playTimer.current = setTimeout(() => {
      // Navigator.popUntil(isFirst) + Get.off(GameScreen(...)): go back to the first entry, then replace it.
      // GameScreen reads the question lists from useDBController.
      const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (idx > 0) {
        window.addEventListener('popstate', () => void navigate('/GameScreen', { replace: true }), { once: true });
        void navigate(-idx);
      } else {
        void navigate('/GameScreen', { replace: true });
      }
    }, 3000);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar title="Choose category" />

      <div className="flex flex-1 flex-col items-center justify-center">
        <div className="flex w-full flex-wrap justify-center">
          {CATEGORIES.map((c, i) => (
            <CategoryType
              key={c.collection}
              categoryType={c.categoryType}
              selectedCategoryColor={categoryColor[i]}
              callback={() => selectCategory(c.collection, i)}
            />
          ))}
        </div>
        {/* <p className="text-[21px]">{'Selected Category: ' + category.substring(13)}</p> */}

        <CustomButton text="Play" callback={play} />
      </div>
    </div>
  );
}
