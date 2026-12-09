import { connectToDatabase } from "@/lib/db";
import Cart, { type ICartItem } from "@/models/cart";
import { attachGuestCookieIfNeeded, resolveCartOwner } from "@/lib/cart-owner";

function serializeItems(items: ICartItem[]) {
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    price: item.price,
    thumbnail: item.thumbnail,
    category: item.category,
    quantity: item.quantity,
  }));
}

export async function GET() {
  try {
    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json(
        { error: "Database unavailable", items: [] },
        { status: 503 }
      );
    }

    const owner = await resolveCartOwner(false);
    if (!owner.ownerKey) {
      return Response.json({ items: [] }, { status: 200 });
    }

    let cart = await Cart.findOne({ ownerKey: owner.ownerKey });

    // Merge guest cart into authenticated user's cart if both exist
    if (owner.userId && owner.guestKey) {
      const guestCart = await Cart.findOne({ ownerKey: owner.guestKey });
      if (guestCart && guestCart.items.length > 0) {
        const merged = cart ? [...cart.items] : [];
        for (const gItem of guestCart.items) {
          const idx = merged.findIndex((i) => String(i.id) === String(gItem.id));
          if (idx >= 0) {
            merged[idx].quantity += gItem.quantity;
          } else {
            merged.push(gItem);
          }
        }
        cart = await Cart.findOneAndUpdate(
          { ownerKey: owner.ownerKey },
          { $set: { userId: owner.userId, items: merged } },
          { upsert: true, new: true }
        );
        await Cart.deleteOne({ ownerKey: owner.guestKey });
      }
    }

    return Response.json(
      { items: cart ? serializeItems(cart.items) : [] },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return Response.json({ error: "Failed to load cart" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, title, price, thumbnail = "", category = "General", quantity = 1 } = body;

    if (
      (typeof id !== "string" && typeof id !== "number") ||
      typeof title !== "string" ||
      !title.trim() ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return Response.json({ error: "Invalid item data" }, { status: 400 });
    }

    const qty = Math.max(1, Math.floor(Number(quantity) || 1));

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ error: "Database unavailable" }, { status: 503 });
    }

    const owner = await resolveCartOwner(true);
    await attachGuestCookieIfNeeded(owner.newSessionId);

    const cart = await Cart.findOne({ ownerKey: owner.ownerKey });
    const items: ICartItem[] = cart ? [...cart.items] : [];

    const existingIdx = items.findIndex((entry) => String(entry.id) === String(id));
    if (existingIdx >= 0) {
      items[existingIdx] = {
        ...items[existingIdx],
        quantity: items[existingIdx].quantity + qty,
      };
    } else {
      items.push({
        id,
        title: title.trim(),
        price,
        thumbnail: typeof thumbnail === "string" ? thumbnail : "",
        category: typeof category === "string" && category.trim() ? category.trim() : "General",
        quantity: qty,
      });
    }

    const updated = await Cart.findOneAndUpdate(
      { ownerKey: owner.ownerKey },
      { $set: { userId: owner.userId, items } },
      { upsert: true, new: true }
    );

    return Response.json(
      { items: serializeItems(updated.items) },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/cart error:", error);
    return Response.json({ error: "Failed to add item to cart" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, action, quantity } = body;

    if (typeof id !== "string" && typeof id !== "number") {
      return Response.json({ error: "Item id is required" }, { status: 400 });
    }

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ error: "Database unavailable" }, { status: 503 });
    }

    const owner = await resolveCartOwner(false);
    if (!owner.ownerKey) {
      return Response.json({ items: [] }, { status: 200 });
    }

    const cart = await Cart.findOne({ ownerKey: owner.ownerKey });
    if (!cart) {
      return Response.json({ items: [] }, { status: 200 });
    }

    const nextItems = cart.items
      .map((item) => {
        if (String(item.id) !== String(id)) return item;
        let nextQty = item.quantity;
        if (action === "increase") nextQty += 1;
        else if (action === "decrease") nextQty -= 1;
        else if (typeof quantity === "number" && Number.isFinite(quantity)) {
          nextQty = Math.floor(quantity);
        }
        return {
          id: item.id,
          title: item.title,
          price: item.price,
          thumbnail: item.thumbnail,
          category: item.category,
          quantity: nextQty,
        };
      })
      .filter((item) => item.quantity > 0);

    const updated = await Cart.findOneAndUpdate(
      { ownerKey: owner.ownerKey },
      { $set: { items: nextItems } },
      { new: true }
    );

    return Response.json(
      { items: updated ? serializeItems(updated.items) : [] },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/cart error:", error);
    return Response.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ error: "Database unavailable" }, { status: 503 });
    }

    const owner = await resolveCartOwner(false);
    if (!owner.ownerKey) {
      return Response.json({ items: [] }, { status: 200 });
    }

    if (!id) {
      await Cart.findOneAndUpdate(
        { ownerKey: owner.ownerKey },
        { $set: { items: [] } },
        { new: true }
      );
      return Response.json({ items: [] }, { status: 200 });
    }

    const cart = await Cart.findOne({ ownerKey: owner.ownerKey });
    if (!cart) {
      return Response.json({ items: [] }, { status: 200 });
    }

    const nextItems = cart.items.filter((item) => String(item.id) !== String(id));
    const updated = await Cart.findOneAndUpdate(
      { ownerKey: owner.ownerKey },
      { $set: { items: nextItems } },
      { new: true }
    );

    return Response.json(
      { items: updated ? serializeItems(updated.items) : [] },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/cart error:", error);
    return Response.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
