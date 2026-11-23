package com.courseregistration.controller;

import com.courseregistration.dto.WishlistResponse;
import com.courseregistration.service.WishlistService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {
    private final WishlistService wishlist;
    public WishlistController(WishlistService wishlist) { this.wishlist = wishlist; }

    @GetMapping
    public List<WishlistResponse> list(Authentication auth) { return wishlist.list(auth.getName()); }

    @PostMapping("/{courseId}")
    @ResponseStatus(HttpStatus.CREATED)
    public WishlistResponse add(@PathVariable Long courseId, Authentication auth) {
        return wishlist.add(auth.getName(), courseId);
    }

    @DeleteMapping("/{courseId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable Long courseId, Authentication auth) { wishlist.remove(auth.getName(), courseId); }
}
