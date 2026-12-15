# Test de voix — Courtside

## 1. Texte de test (à générer avec chaque moteur)

Pick and roll · étape 4 « Le roll ». Version réécrite pour l'oral :
sigles en toutes lettres, phrases courtes, pauses marquées.

```
Dès que le défenseur du meneur a contourné l'écran… le pivot se retourne, et plonge vers le panier. C'est ça, le roll.

Maintenant, regardez le défenseur du pivot. Il est seul… face à deux attaquants. Deux contre un.

S'il recule pour suivre le pivot, le meneur file au panier.
S'il monte pour arrêter le meneur… le pivot est libre, juste derrière lui !
```

Version d'origine, pour comparaison (celle affichée dans l'application) :

> Dès que x1 est passé, le pivot se retourne et plonge vers le cercle : c'est le roll.
> x5 se retrouve seul face à deux attaquants, un 2 contre 1. S'il recule sur le pivot,
> le meneur va au panier. S'il monte sur le meneur, le pivot est libre derrière lui.

Si le moteur prononce mal « roll », essayer « rôl » ou « le rôle ».

## 2. Échantillon de référence à enregistrer (pour le clonage)

À lire **avec l'intention voulue** : comme si vous expliquiez une action à un ami
pendant un match. Environ 25 secondes. Pièce calme, pas de musique, micro à 20 cm.

```
Regarde bien ce qui se passe, là. Le meneur attaque, et deux défenseurs viennent sur lui.
Du coup… il y a forcément quelqu'un de libre ! Et c'est exactement ce qu'il a vu.
Une passe, rapide, dans le dos de la défense… et panier. Franchement, c'est magnifique.
Tu vois ? Au basket, ce n'est pas celui qui court le plus vite qui gagne.
C'est celui qui lit le jeu une seconde avant les autres.
```

## 3. Réglages de départ

- **Chatterbox (multilingue)** : expressivité (*exaggeration*) 0,6 · *CFG / pace* 0,4.
  Si la voix devient théâtrale, redescendre l'expressivité vers 0,5.
- **Qwen3-TTS** : clonage avec l'échantillon ci-dessus. Optionnel : profil décrit en texte,
  par exemple « voix chaleureuse, ton de commentateur sportif enthousiaste mais posé,
  débit clair, français ».
- **Kokoro `ff_siwis`** : à générer aussi, comme point de comparaison.

## 4. Ce qu'il faut écouter

1. Les pauses (« … ») sont-elles respectées ?
2. La dernière phrase monte-t-elle en intensité ?
3. La voix reste-t-elle naturelle, sans exagération ?
4. Les mots de basket (« roll », « pivot », « meneur ») sont-ils bien prononcés ?
